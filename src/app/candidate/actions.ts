"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCandidate } from "@/lib/candidate-auth";
import { owned, publishDecision, visible } from "@/features/portal/service";
import { eligible } from "@/features/portal/templates";
import { draftProfile, keys } from "@/features/recruitment/profile";
import { storeResume, removeResume } from "@/features/recruitment/storage";
import { allowRecruitmentAttempt } from "@/features/recruitment/rate-limit";
import { emailNotificationsEnabled, sendPortalMail } from "@/lib/mailer";
import { randomBytes, createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";

const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export async function recover(form: FormData) {
  const token = String(form.get("token") || "");
  if (token) {
    const password = String(form.get("password") || "");
    if (password.length < 12 || password.length > 72 || !/^\w{64}$/.test(token))
      redirect("/candidate/recover?error=1");
    const where = { resetHash: hash(token), resetExpires: { gt: new Date() } };
    if (!(await prisma.candidate.findFirst({ where, select: { id: true } })))
      redirect("/candidate/recover?error=1");
    const saved = await prisma.candidate.updateMany({
      where,
      data: {
        passwordHash: await bcrypt.hash(password, 12),
        sessionVersion: { increment: 1 },
        resetHash: null,
        resetExpires: null,
      },
    });
    if (!saved.count) redirect("/candidate/recover?error=1");
    redirect("/auth/login");
  }
  if (!emailNotificationsEnabled()) redirect("/candidate/recover");
  const email = String(form.get("email") || "")
    .trim()
    .toLowerCase();
  if (
    z.email().safeParse(email).success &&
    (await allowRecruitmentAttempt("portal-recovery", email, 3, 3600000))
  ) {
    const secret = randomBytes(32).toString("hex");
    const changed = await prisma.candidate.updateMany({
      where: { email },
      data: {
        resetHash: hash(secret),
        resetExpires: new Date(Date.now() + 1800000),
      },
    });
    if (changed.count)
      await sendPortalMail(
        email,
        "Reset your candidate password",
        "Use this private link within 30 minutes: " +
          process.env.SITE_URL +
          "/candidate/recover?token=" +
          secret,
      ).catch(() => {});
  }
  redirect("/candidate/recover?sent=1");
}
export async function candidateAction(f: FormData) {
  const c = await requireCandidate("/candidate/dashboard");
  const get = (k: string) => String(f.get(k) ?? "").trim();
  const action = get("action"),
    id = get("id"),
    candidateId = c.id;
  let destination = "dashboard";
  try {
    if (action === "profile") {
      destination = "profile";
      const details = draftProfile.parse(
        Object.fromEntries(keys.map((k) => [k, get(k)])),
      );
      details.email = c.email;
      if (details.employed === "yes") details.currentTo = "Present";
      const fullName = [details.firstName, details.middleName, details.lastName]
        .filter(Boolean)
        .join(" ");
      if (!details.firstName || !details.lastName || fullName.length > 120)
        throw Error();
      await prisma.candidate.update({
        where: { id: c.id },
        data: {
          fullName,
          phone: details.phone,
          profile: {
            details,
            skills: get("skills").slice(0, 1200),
            references: get("references").slice(0, 1500),
            letter: get("letter").slice(0, 2000),
            preference: get("preference").slice(0, 100),
          },
        },
      });
    } else if (action === "settings") {
      destination = "settings";
      await prisma.candidate.update({
        where: { id: c.id },
        data: { notifyEmail: get("notify") === "on" },
      });
    } else if (action === "upload") {
      destination = "documents";
      const file = f.get("file"),
        kind = get("kind");
      if (
        !(file instanceof File) ||
        !["CV", "Cover letter", "Academic", "Certification", "Other"].includes(
          kind,
        ) ||
        !(await allowRecruitmentAttempt("portal-upload", c.id, 12, 3600000))
      )
        throw Error();
      const saved = await storeResume(file);
      if (!saved) throw Error();
      try {
        await prisma.candidateFile.create({
          data: {
            candidateId,
            kind,
            name: saved.fileName,
            objectKey: saved.objectKey,
          },
        });
      } catch (e) {
        await removeResume(saved.absolutePath);
        throw e;
      }
    } else if (["read", "unread", "archive", "restore"].includes(action)) {
      destination = "inbox";
      const changed = await prisma.candidateMessage.updateMany({
        where: { id, application: owned(c.id), ...visible() },
        data:
          action === "read" || action === "unread"
            ? { readAt: action === "read" ? new Date() : null }
            : { archived: action === "archive" },
      });
      if (!changed.count) throw Error();
    } else {
      destination = action === "withdraw" ? "applications" : "interviews";
      await prisma.$transaction(async (tx) => {
        const a = await tx.recruitmentApplication.findFirstOrThrow({
          where: { id, ...owned(c.id) },
          include: { interview: true },
        });
        if (action === "withdraw") {
          if (
            get("confirm") !== "on" ||
            !eligible.includes(a.publicStage) ||
            process.env.CANDIDATE_WITHDRAWAL === "false"
          )
            throw Error();
          const changed = await tx.recruitmentApplication.updateMany({
            where: { id, status: a.status, publicStage: a.publicStage },
            data: { status: "WITHDRAWN", hrTokenHash: null },
          });
          if (!changed.count) throw Error();
          await publishDecision(tx, id, "WITHDRAWN");
          await tx.recruitmentApplicationEvent.create({
            data: {
              applicationId: id,
              fromStatus: a.status,
              toStatus: "WITHDRAWN",
            },
          });
        } else {
          const i = a.interview;
          if (
            a.publicStage !== "Interview scheduled" ||
            !i ||
            !["Confirmed", "Declined", "Reschedule requested"].includes(
              action,
            ) ||
            (action === "Reschedule requested" && !i.allowReschedule)
          )
            throw Error();
          const changed = await tx.candidateInterview.updateMany({
            where: {
              applicationId: id,
              revision: Number(get("revision")),
              startsAt: { gt: new Date() },
              response: "Pending",
            },
            data: { response: action },
          });
          if (!changed.count) throw Error();
          if (action !== "Confirmed")
            await tx.candidateMessage.updateMany({
              where: {
                applicationId: id,
                category: "reminder",
                visibleAt: { gt: new Date() },
              },
              data: { cancelled: true, delivery: "Cancelled" },
            });
        }
        const team = await tx.user.findMany({
          where: {
            isActive: true,
            deletedAt: null,
            roleAssignments: {
              some: {
                role: {
                  organizationId: a.organizationId,
                  permissions: {
                    some: { permission: { key: "recruitment:manage" } },
                  },
                },
              },
            },
          },
          select: { id: true },
        });
        if (team.length)
          await tx.notification.createMany({
            data: team.map(({ id: userId }) => ({
              userId,
              organizationId: a.organizationId,
              title: "Candidate response",
              body: action + " | " + a.id,
            })),
          });
        await tx.auditLog.create({
          data: {
            organizationId: a.organizationId,
            action: "candidate." + action,
            entityType: "RecruitmentApplication",
            entityId: id,
          },
        });
      });
    }
  } catch {
    redirect("/candidate/" + destination + "?failed=1");
  }
  revalidatePath("/candidate", "layout");
  redirect("/candidate/" + destination + "?saved=1");
}
