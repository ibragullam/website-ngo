"use server";
import { mkdir, writeFile } from "node:fs/promises";
import { redirect } from "next/navigation";
import { prisma as db } from "@/lib/prisma";
import { demoMode } from "@/config/demo";
import { requireProcurement, keyOf } from "./data";
import { manage, kinds, templates, notify } from "./supply";
import { accepting, status, type RecordState } from "./model";
import { z } from "zod";
export async function operate(f: FormData) {
  const get = (k: string) =>
    String(f.get(k) || "")
      .trim()
      .slice(0, 2000);
  const op = get("op"),
    id = get("id"),
    reason = get("reason"),
    tab = encodeURIComponent(get("tab"));
  const permissions: Record<string, string> = {
    category: "settings",
    receipt: "intake",
    assign: "intake",
    clarify: "intake",
    propose: "intake",
    evaluate: "evaluate",
    approve: "decide",
    template: "settings",
    documents: "settings",
    capture: "settings",
  };
  if (!Object.hasOwn(permissions, op)) redirect("/admin/unauthorized");
  const { p } = await requireProcurement(permissions[op]),
    org = p.organizationId,
    actor = p.userId;
  const demo = await demoMode();
  const check = (v: unknown) => {
    if (!v) throw Error("Invalid operation");
  };
  try {
    await db.$transaction(
      async (tx) => {
        const audit = async (key: string) =>
          tx.auditLog.create({
            data: {
              organizationId: org,
              actorId: actor,
              action: op,
              entityType: "supplier-register",
              entityId: key,
              metadata: { reason },
            },
          });
        if (op === "category") {
          const code = get("code"),
            year = Number(code.split("/")[2]);
          check(
            /^HIH\/\d{1,6}\/20\d{2}$/.test(code) &&
              get("group") &&
              get("display") &&
              get("name") &&
              reason,
          );
          const data = {
            group: get("group"),
            name: get("name"),
            display: get("display"),
            requirements: get("requirements"),
            eligibility: get("eligibility"),
            position: Number(get("position")),
            active: f.has("active"),
          };
          if (id)
            await tx.supplyCategory.update({ where: { id, org, code }, data });
          else
            await tx.supplyCategory.create({
              data: { ...data, source: data.display, org, year, code },
            });
          await audit(code);
          return;
        }
        if (op === "documents") {
          const names = [
            ...new Set(
              get("text")
                .split(/\r?\n/)
                .map((t) => t.trim())
                .filter(Boolean),
            ),
          ];
          check(
            kinds.includes(id) &&
              names.length &&
              names.every((n) => n.length <= 100),
          );
          const key = "supply-docs:" + id,
            value = names.join("\n");
          await tx.cmsSetting.upsert({
            where: keyOf(org, key),
            create: { organizationId: org, key, value },
            update: { value },
          });
          await audit(id);
          return;
        }
        if (op === "template") {
          check(
            Object.hasOwn(templates, id) &&
              get("text").split("|").length === 2 &&
              get("text")
                .split("|")
                .every((t) => t.trim()),
          );
          const key = "supply-template:" + id,
            value = get("text");
          await tx.cmsSetting.upsert({
            where: keyOf(org, key),
            create: { organizationId: org, key, value },
            update: { value },
          });
          await audit(id);
          return;
        }
        if (op === "capture") {
          check(demo && z.uuid().safeParse(id).success);
          const message = await tx.supplyMessage.findFirstOrThrow({
            where: {
              id,
              supplier: { org },
              delivery: { in: ["Held", "Failed"] },
              attempts: { lt: 3 },
            },
          });
          let delivery = "Failed",
            attempts = message.attempts;
          while (attempts < 3 && delivery === "Failed") {
            attempts++;
            try {
              await mkdir(".private/supplier-outbox", { recursive: true });
              await writeFile(
                ".private/supplier-outbox/" + id + ".json",
                JSON.stringify({
                  subject: message.subject,
                  body: message.body,
                  supplierId: message.supplierId,
                }),
                { mode: 0o600 },
              );
              delivery = "Local capture";
            } catch {
              if (attempts < 3)
                await new Promise((resolve) =>
                  setTimeout(resolve, 100 * attempts),
                );
            }
          }
          await tx.supplyMessage.update({
            where: { id, attempts: message.attempts },
            data: { delivery, attempts },
          });
          await audit(id);
          return;
        }
        if (op === "receipt") {
          const supplier = await tx.supplier.findFirstOrThrow({
            where: {
              org,
              id: get("supplier"),
              verified: true,
              suspended: false,
            },
          });
          const category = await tx.supplyCategory.findFirstOrThrow({
            where: { org, id: get("category"), active: true },
          });
          const row = await tx.cmsSetting.findUniqueOrThrow({
            where: keyOf(org, "proc-item:" + get("notice")),
          });
          const n = (row.value as unknown as RecordState).live;
          if (
            !n ||
            !n.codes?.includes(category.code) ||
            !n.close ||
            (n.category === "Supplier Prequalification" &&
              category.year === 2027) ||
            !accepting(status(n, Date.now())) ||
            !["Physical delivery", "Email"].includes(n.method) ||
            !reason
          )
            throw Error("Closed");
          const workflow =
            n.category === "Supplier Prequalification"
              ? "Prequalification"
              : n.category === "Consultancy"
                ? "Consultancy"
                : "Tender";
          const c = await tx.supplyCase.create({
            data: {
              supplierId: supplier.id,
              notice: n.id,
              title: n.title,
              categoryId: category.id,
              workflow,
              events: { create: { actor, reason, stage: "Received" } },
            },
          });
          await notify(
            tx,
            org,
            supplier.id,
            c.id,
            "Received",
            {
              title: c.title,
              name: supplier.name,
              reference: c.id,
              date: c.created.toISOString(),
              category: category.code,
            },
            c.id,
          );
          await audit(c.id);
          return;
        }
        const c = await tx.supplyCase.findFirstOrThrow({
          where: { id, supplier: { org }, category: { org } },
          include: {
            events: { orderBy: { created: "asc" } },
            category: true,
            supplier: { select: { name: true } },
          },
        });
        check(reason && c.updated.toISOString() === get("version"));
        let stage = c.stage,
          assigned = c.assigned,
          criteria = c.criteria,
          weight = c.weight,
          proposal = c.proposal,
          proposer = c.proposer,
          until = c.until;
        const panel = c.events.findLast(
          (e) =>
            e.stage === "Under review" &&
            (e.evaluation as { members?: string[] } | null)?.members,
        )?.evaluation as { members: string[]; dual: boolean } | undefined;
        const prior = c.events.filter(
          (e) =>
            (e.evaluation as { independent?: boolean } | null)?.independent,
        );
        const committee = panel?.members || [assigned];
        let evaluation;
        if (op === "assign") {
          check(
            ["Received", "Clarification"].includes(stage) && get("criteria"),
          );
          assigned = get("assigned");
          criteria = get("criteria");
          weight = Number(get("weight"));
          const members = [
            ...new Set([assigned, ...f.getAll("extra").map(String)]),
          ];
          check(
            !prior.length &&
              members.length <= 9 &&
              members.every((k) => z.uuid().safeParse(k).success) &&
              !members.includes(actor),
          );
          const grants = await tx.cmsSetting.count({
            where: {
              organizationId: org,
              key: { in: members.map((k) => "proc-role:" + k) },
              value: { equals: "Evaluation Committee Member" },
            },
          });
          check(
            (await tx.user.count({
              where: {
                id: { in: members },
                isActive: true,
                deletedAt: null,
                roleAssignments: { some: { role: { organizationId: org } } },
              },
            })) === members.length,
          );
          evaluation = { members, dual: f.has("dual") };
          check(
            grants === members.length &&
              Number.isInteger(weight) &&
              weight >= 0 &&
              weight <= 100,
          );
          stage = "Under review";
        } else if (op === "clarify") {
          check(
            !prior.length &&
              ["Received", "Under review"].includes(stage) &&
              get("instructions"),
          );
          stage = "Clarification";
        } else if (op === "evaluate") {
          check(
            stage === "Under review" &&
              actor === assigned &&
              committee.includes(actor) &&
              !prior.some((e) => e.actor === actor) &&
              f.has("independent") &&
              ["yes", "no"].includes(get("eligible")),
          );
          const score = z.coerce.number().min(0).max(100);
          check(get("technical") && (weight === 100 || get("financial")));
          evaluation = {
            total:
              Math.round(
                score.parse(get("technical")) * weight +
                  score.parse(get("financial")) * (100 - weight),
              ) / 100,
            independent: true,
            eligible: get("eligible"),
            technical: score.parse(get("technical")),
            financial: weight === 100 ? null : score.parse(get("financial")),
            criteria,
            weight,
          };
          const remaining = committee.filter(
            (k) => k !== actor && !prior.some((e) => e.actor === k),
          );
          if (remaining.length) assigned = remaining[0];
          else {
            const all = [
              ...prior.map(
                (e) => e.evaluation as { total: number; eligible: string },
              ),
              evaluation,
            ];
            evaluation = {
              ...evaluation,
              average:
                Math.round(
                  (all.reduce((sum, r) => sum + r.total, 0) * 100) / all.length,
                ) / 100,
              allEligible: all.every((r) => r.eligible === "yes"),
            };
            stage = "Evaluated";
          }
        } else if (op === "propose") {
          check(stage === "Evaluated" && !committee.includes(actor));
          proposal = get("proposal");
          proposer = actor;
          check(
            (c.workflow === "Prequalification"
              ? ["Prequalified", "Not prequalified"]
              : ["Selected", "Not selected"]
            ).includes(proposal),
          );
          if (["Selected", "Prequalified"].includes(proposal)) {
            const record = await tx.supplyEvent.findFirstOrThrow({
              where: { caseId: id, stage: "Evaluated" },
              orderBy: { created: "desc" },
            });
            check(
              (record.evaluation as { eligible: string }).eligible === "yes" &&
                (record.evaluation as { allEligible?: boolean }).allEligible !==
                  false,
            );
          }
          if (proposal === "Prequalified") {
            until = new Date(get("until") + "T23:59:59+03:00");
            check(+until > Date.now());
          }
          stage = "Proposed";
        } else {
          check(
            ["Proposed", "Endorsed"].includes(stage) &&
              !committee.includes(actor) &&
              !c.events.some(
                (e) => e.stage === "Endorsed" && e.actor === actor,
              ) &&
              actor !== proposer &&
              proposal,
          );
          stage = panel?.dual && stage === "Proposed" ? "Endorsed" : proposal;
        }
        await tx.supplyCase.update({
          where: { id, updated: c.updated },
          data: {
            stage,
            assigned,
            criteria,
            weight,
            proposal,
            proposer,
            until,
            events: { create: { actor, stage, reason, evaluation } },
          },
        });
        if (stage !== "Endorsed" && ["approve", "clarify"].includes(op))
          await notify(
            tx,
            org,
            c.supplierId,
            id + ":" + c.updated.toISOString(),
            stage,
            {
              title: c.title,
              name: c.supplier.name,
              reference: id,
              category: c.category.code,
              status: stage,
              instructions: get("instructions"),
              deadline: until?.toISOString() || "",
              date: c.created.toISOString(),
            },
            id,
          );
        await audit(id);
      },
      { isolationLevel: "Serializable" },
    );
  } catch {
    redirect(manage + "?tab=" + tab + "&error=1");
  }
  redirect(manage + "?tab=" + tab + "&saved=1");
}
