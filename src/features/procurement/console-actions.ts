"use server";
import { redirect } from "next/navigation";
import { prisma as db } from "@/lib/prisma";
import { z } from "zod";
import { requireProcurement } from "./data";
import { notify } from "./supply";
import { demoMode } from "@/config/demo";
export async function change(f: FormData) {
  const v = (key: string) =>
    String(f.get(key) || "")
      .trim()
      .slice(0, 1500);
  const op = v("op"),
    id = v("id"),
    reason = v("reason");
  const rules: Record<string, string> = {
    suspend: "decide",
    restore: "decide",
    verify: "decide",
    contract: "decide",
    authorize: "decide",
    complete: "decide",
    reject: "decide",
    remind: "decide",
    prepare: "settings",
    note: "intake",
  };
  if (!Object.hasOwn(rules, op)) redirect("/admin/unauthorized");
  const { p } = await requireProcurement(rules[op]),
    org = p.organizationId,
    actor = p.userId;
  const home =
    "/admin/procurement/" +
    (op === "prepare"
      ? "categories"
      : op === "note"
        ? "applications"
        : ["restore", "suspend", "verify"].includes(op)
          ? "suppliers"
          : "awards");
  const demo = await demoMode();
  try {
    if (reason.length < 3) throw Error();
    await db.$transaction(
      async (tx) => {
        let target = id;
        if (op === "prepare") {
          const from = Number(v("from")),
            year = Number(v("year"));
          if (
            !Number.isInteger(year) ||
            !(from < year && year <= 2099) ||
            (await tx.supplyCategory.count({ where: { org, year } }))
          )
            throw Error();
          const records = await tx.supplyCategory.findMany({
            where: { org, year: from },
          });
          if (!records.length) throw Error();
          await tx.supplyCategory.createMany({
            data: records.map((r) => ({
              org,
              code: r.code.replace(/\d{4}$/, String(year)),
              year,
              group: r.group,
              position: r.position,
              name: r.name,
              display: r.display,
              source: r.source,
              requirements: r.requirements,
              eligibility: r.eligibility,
              active: false,
            })),
          });
          target = String(year);
        } else if (op === "suspend" || op === "restore") {
          await tx.supplier.update({
            where: { org, id, suspended: op === "restore" },
            data: { suspended: op === "suspend", version: { increment: 1 } },
          });
        } else if (op === "note") {
          await tx.supplyEvent.create({
            data: {
              caseId: (
                await tx.supplyCase.findFirstOrThrow({
                  where: { id, supplier: { org } },
                })
              ).id,
              actor,
              reason,
              stage: "Internal note",
            },
          });
        } else if (op === "verify") {
          const review = z.enum(["Verified", "Rejected"]).parse(v("review"));
          const doc = await tx.supplyDocument.update({
            where: { id, supplier: { org }, review: "Pending" },
            data: { review },
            select: { supplierId: true, kind: true },
          });
          await tx.supplyMessage.create({
            data: {
              supplierId: doc.supplierId,
              event: "document:" + id,
              subject: "Document review",
              body: doc.kind + " · " + review,
              kind: "Document",
            },
          });
        } else if (op === "contract") {
          const c = await tx.supplyCase.findFirstOrThrow({
            where: {
              id,
              stage: "Selected",
              supplier: { org, suspended: false },
              contract: null,
            },
          });
          const starts = new Date(
              z.iso.date().parse(v("starts")) + "T00:00:00+03:00",
            ),
            ends = new Date(z.iso.date().parse(v("ends")) + "T23:59:59+03:00");
          const reference = z
            .string()
            .regex(/^[a-zA-Z0-9][a-zA-Z0-9_/-]{2,69}$/)
            .parse(v("reference"))
            .toUpperCase();
          const currency = z
              .string()
              .regex(/^[A-Z]{3}$/)
              .parse(v("currency")),
            amount = z
              .string()
              .regex(/^\d{1,16}(\.\d{1,2})?$/)
              .parse(v("amount"));
          if (ends <= starts || !v("officer") || Number(amount) <= 0)
            throw Error();
          const file = f.get("document");
          let document;
          if (file instanceof File && file.size) {
            if (!demo || file.size > 900000 || file.type !== "application/pdf")
              throw Error();
            document = Buffer.from(await file.arrayBuffer());
            if (
              document.toString("ascii", 0, 5) !== "%PDF-" ||
              !document.subarray(-256).includes("%%EOF")
            )
              throw Error();
          }
          target = (
            await tx.supplyContract.create({
              data: {
                org,
                reference,
                creator: actor,
                caseId: c.id,
                amount,
                currency,
                starts,
                ends,
                officer: v("officer"),
                reminderDays: z.coerce
                  .number()
                  .int()
                  .min(1)
                  .max(365)
                  .parse(v("days")),
                document,
              },
              select: { id: true },
            })
          ).id;
        } else {
          const c = await tx.supplyContract.findFirstOrThrow({
            where: {
              org,
              id,
              application: { supplier: { org, suspended: false } },
            },
            select: {
              stage: true,
              ends: true,
              reminderDays: true,
              creator: true,
              reference: true,
              application: {
                select: { supplierId: true, id: true, title: true },
              },
            },
          });
          const a = c.application;
          if (op === "remind") {
            if (
              c.stage !== "Approved" ||
              +c.ends < Date.now() ||
              +c.ends > Date.now() + c.reminderDays * 86400000
            )
              throw Error();
            await tx.supplyMessage.create({
              data: {
                supplierId: a.supplierId,
                caseId: a.id,
                event: "expiry:" + id,
                kind: "Contract",
                subject: "Contract expiry reminder",
                body:
                  c.reference + " ends on " + c.ends.toISOString().slice(0, 10),
              },
            });
          } else {
            if (op !== "complete" && c.creator === actor) throw Error();
            const stage =
              op === "complete"
                ? "Completed"
                : op === "authorize"
                  ? "Approved"
                  : "Rejected";
            await tx.supplyContract.update({
              where: {
                org,
                id,
                stage: op === "complete" ? "Approved" : "Pending",
              },
              data: {
                stage,
                ...(op === "complete" ? {} : { approver: actor }),
              },
              select: { id: true },
            });
            if (op === "authorize")
              await notify(
                tx,
                org,
                a.supplierId,
                "contract:" + id,
                "Outcome",
                {
                  title: a.title,
                  reference: c.reference,
                  status: "Award approved",
                },
                a.id,
              );
          }
        }
        await tx.auditLog.create({
          data: {
            organizationId: org,
            actorId: actor,
            entityType: "supplier-register",
            entityId: target,
            action: op,
            metadata: { reason },
          },
        });
      },
      { isolationLevel: "Serializable" },
    );
  } catch {
    redirect(home + "?error=1");
  }
  redirect(home + "?saved=1");
}
