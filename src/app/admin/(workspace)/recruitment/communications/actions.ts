"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createHash } from "node:crypto";
import { z } from "zod";
import { requireRecruitmentManage } from "@/lib/recruitment-auth";
import { prisma } from "@/lib/prisma";
import { notify, publishDecision, dispatch } from "@/features/portal/service";
import {
  noticeTitles,
  render,
  values,
  terminal,
  type Kind,
} from "@/features/portal/templates";
import { storeResume, removeResume } from "@/features/recruitment/storage";
import type { RecruitmentApplicationStatus } from "@/generated/prisma/client";

const base = "/admin/recruitment/communications";
function time(input: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(input)) throw Error();
  const at = new Date(input + ":00+03:00");
  if (
    !Number.isFinite(+at) ||
    +at <= Date.now() ||
    new Date(+at + 10800000).toISOString().slice(0, 16) !== input
  )
    throw Error();
  return at;
}
export async function communicate(form: FormData) {
  const { organizationId, userId } = await requireRecruitmentManage();
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const action = get("action"),
    kind = get("kind") as Kind;
  let attachment: Awaited<ReturnType<typeof storeResume>> = null;
  try {
    if (action === "dispatch") {
      await dispatch(organizationId);
    } else if (action === "retry") {
      const changed = await prisma.candidateMessage.updateMany({
        where: {
          id: get("id"),
          application: { organizationId },
          delivery: "Failed",
          cancelled: false,
        },
        data: { delivery: "Queued", nextAttempt: new Date(), attempts: 0 },
      });
      if (!changed.count) throw Error();
      await prisma.auditLog.create({
        data: {
          organizationId,
          actorId: userId,
          action: "candidate.message.retry",
          entityType: "CandidateMessage",
          entityId: get("id"),
        },
      });
    } else if (action === "template") {
      if (!Object.hasOwn(noticeTitles, kind)) throw Error();
      const data = {
        subject: z.string().min(3).max(200).parse(get("subject")),
        body: z.string().min(10).max(6000).parse(get("body")),
        email: get("email") === "on",
      };
      const allowed = values.filter((k) =>
        k.startsWith("Interview")
          ? ["invitation", "reschedule", "reminder"].includes(kind)
          : k !== "Details" || ["documents", "update"].includes(kind),
      );
      render(
        data.subject + data.body,
        Object.fromEntries(allowed.map((v) => [v, v])),
      );
      await prisma.$transaction([
        prisma.portalTemplate.upsert({
          where: { organizationId_kind: { organizationId, kind } },
          create: { organizationId, kind, ...data },
          update: data,
        }),
        prisma.auditLog.create({
          data: {
            organizationId,
            actorId: userId,
            action: "candidate.template.updated",
            entityType: "PortalTemplate",
            entityId: organizationId,
            metadata: { kind },
          },
        }),
      ]);
    } else {
      const ids = z
        .array(z.uuid())
        .min(1)
        .max(50)
        .parse(form.getAll("recipient"));
      if (get("approve") !== "on" || new Set(ids).size !== ids.length)
        throw Error();
      const f = form.get("attachment");
      if (action === "send" && f instanceof File && f.size) {
        attachment = await storeResume(f);
        if (!attachment) throw Error();
      }
      const attachmentKey = attachment?.objectKey;
      await prisma.$transaction(
        async (tx) => {
          for (const id of ids.sort()) {
            await tx.$queryRaw`SELECT id FROM "RecruitmentApplication" WHERE id=${id}::uuid AND "organizationId"=${organizationId}::uuid FOR UPDATE`;
            const a = await tx.recruitmentApplication.findFirstOrThrow({
              where: { id, organizationId, candidateId: { not: null } },
              include: { interview: true },
            });
            if (terminal.includes(a.publicStage)) throw Error();
            if (action === "send") {
              if (!["documents", "update"].includes(kind)) throw Error();
              const details = z.string().min(3).max(3000).parse(get("details"));
              const at = get("at") ? time(get("at")) : undefined;
              const eventKey = createHash("sha256")
                .update(JSON.stringify([kind, details, at]))
                .digest("hex");
              if (
                await tx.candidateMessage.findUnique({
                  where: {
                    applicationId_eventKey: { applicationId: id, eventKey },
                  },
                })
              )
                throw Error();
              await notify(tx, id, kind, userId, {
                eventKey,
                details,
                at,
                attachmentKey,
                portalOnly: get("portalOnly") === "on",
              });
              continue;
            }
            let status: RecruitmentApplicationStatus;
            if (action === "schedule") {
              if (
                ids.length !== 1 ||
                !["Shortlisted", "Interview scheduled"].includes(a.publicStage)
              )
                throw Error();
              const startsAt = time(get("at"));
              const format = z
                .enum(["In person", "Online", "Phone"])
                .parse(get("format"));
              const venue = z.string().min(3).max(500).parse(get("venue"));
              if (
                format === "Online" &&
                (!z.url().safeParse(venue).success ||
                  !venue.startsWith("https://"))
              )
                throw Error();
              const data = {
                startsAt,
                format,
                venue,
                duration: z.coerce
                  .number()
                  .int()
                  .min(10)
                  .max(480)
                  .parse(get("duration")),
                instructions: z
                  .string()
                  .min(3)
                  .max(2000)
                  .parse(get("instructions")),
                allowReschedule: get("allow") === "on",
              };
              if (a.interview?.startsAt.getTime() === +startsAt) throw Error();
              const i = await tx.candidateInterview.upsert({
                where: { applicationId: id },
                create: { applicationId: id, ...data },
                update: {
                  ...data,
                  response: "Pending",
                  revision: { increment: 1 },
                },
              });
              await tx.candidateMessage.updateMany({
                where: {
                  applicationId: id,
                  category: "reminder",
                  visibleAt: { gt: new Date() },
                },
                data: { cancelled: true, delivery: "Cancelled" },
              });
              await notify(
                tx,
                id,
                i.revision === 1 ? "invitation" : "reschedule",
                userId,
                { eventKey: "invite-" + i.revision },
              );
              if (+startsAt > Date.now() + 86400000)
                await notify(tx, id, "reminder", userId, {
                  eventKey: "reminder-" + i.revision,
                  at: new Date(+startsAt - 86400000),
                });
              await tx.recruitmentApplication.update({
                where: { id },
                data: { publicStage: "Interview scheduled" },
              });
              status = "INTERVIEW";
            } else {
              const decision = z
                .enum([
                  "SHORTLISTED",
                  "COMPLETED",
                  "HIRED",
                  "REJECTED",
                  "CANCELLED",
                ])
                .parse(action);
              if (
                decision === "COMPLETED" &&
                (!a.interview ||
                  a.interview.startsAt > new Date() ||
                  a.interview.response === "Declined")
              )
                throw Error();
              await publishDecision(tx, id, decision, userId);
              status =
                decision === "CANCELLED"
                  ? "WITHDRAWN"
                  : decision === "COMPLETED"
                    ? "INTERVIEW"
                    : decision;
            }
            await tx.recruitmentApplication.update({
              where: { id },
              data: {
                status,
                hrTokenHash: null,
                events: {
                  create: {
                    actorId: userId,
                    fromStatus: a.status,
                    toStatus: status,
                    note: "Approved: " + action,
                  },
                },
              },
            });
            await tx.auditLog.create({
              data: {
                organizationId,
                actorId: userId,
                action: "candidate.approved." + action,
                entityType: "RecruitmentApplication",
                entityId: id,
              },
            });
          }
        },
        { timeout: 20000 },
      );
    }
  } catch {
    if (attachment) await removeResume(attachment.absolutePath).catch(() => {});
    redirect(base + "?failed=1");
  }
  revalidatePath(base);
  redirect(base + "?saved=1");
}
