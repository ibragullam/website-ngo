import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { emailNotificationsEnabled, sendPortalMail } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";
import {
  clock,
  company,
  contact,
  day,
  publicDecisions,
  reference,
  render,
  standard,
  terminal,
  transition,
  type Kind,
} from "./templates";

type Tx = Prisma.TransactionClient;
export const visible = () => ({
  cancelled: false,
  visibleAt: { lte: new Date() },
});
export function owned(candidateId: string) {
  return {
    candidateId,
    organization: {
      slug: process.env.RECRUITMENT_ORGANIZATION_SLUG || "chigaitan",
      deletedAt: null,
    },
  };
}
export async function notify(
  tx: Tx,
  applicationId: string,
  kind: Kind,
  actorId?: string,
  options: {
    eventKey?: string;
    at?: Date;
    details?: string;
    attachmentKey?: string;
    portalOnly?: boolean;
  } = {},
) {
  const a = await tx.recruitmentApplication.findUniqueOrThrow({
    where: { id: applicationId },
    include: {
      job: { select: { title: true, jobCode: true } },
      candidate: { select: { notifyEmail: true } },
      interview: true,
    },
  });
  if (!a.candidate) return;
  if (!actorId && !["acknowledgment", "withdrawal"].includes(kind))
    throw Error("Approval required");
  const { organizationId, interview: i } = a;
  const template =
    (await tx.portalTemplate.findUnique({
      where: { organizationId_kind: { organizationId, kind } },
    })) ?? standard(kind);
  const vars = {
    "Applicant Name": a.candidateName,
    "Job Position": a.job.title,
    "Job Reference": a.job.jobCode,
    "Application Reference": reference(a.id),
    "Application Date": day(a.submittedAt),
    "Company Name": company,
    "Company Email Address": contact,
    "Candidate Portal Link": new URL(
      "/candidate/applications/" + a.id,
      process.env.SITE_URL,
    ).href,
    "Interview Date": i ? day(i.startsAt) : "",
    "Interview Time": i ? clock(i.startsAt) : "",
    "Interview Location": i?.venue ?? "",
    "Interview Link": i?.venue.startsWith("https://") ? i.venue : "",
    "Interview Instructions": i?.instructions ?? "",
    Details: options.details ?? "",
  };
  const queued =
    emailNotificationsEnabled() &&
    !options.portalOnly &&
    template.email &&
    a.candidate.notifyEmail;
  const eventKey = options.eventKey ?? kind;
  const created = await tx.candidateMessage.createMany({
    skipDuplicates: true,
    data: [
      {
        applicationId,
        eventKey,
        actorId,
        category: kind,
        subject: render(template.subject, vars),
        body: render(template.body, vars),
        visibleAt: options.at,
        attachmentKey: options.attachmentKey,
        delivery: queued ? "Queued" : "Disabled",
        nextAttempt: options.at,
      },
    ],
  });
  if (created.count)
    await tx.auditLog.create({
      data: {
        organizationId,
        actorId,
        action: "candidate.message." + kind,
        entityType: "RecruitmentApplication",
        entityId: a.id,
        metadata: { eventKey, queued },
      },
    });
}

export async function publishDecision(
  tx: Tx,
  id: string,
  status: string,
  actorId?: string,
) {
  const a = await tx.recruitmentApplication.findUniqueOrThrow({
    where: { id },
    select: { publicStage: true },
  });
  if (terminal.includes(a.publicStage)) throw Error("Application closed");
  let decision = publicDecisions[status];
  if (status === "CANCELLED")
    decision = ["Recruitment cancelled", "cancellation"];
  if (status === "COMPLETED") decision = ["Interview completed", null];
  if (status === "REJECTED" && a.publicStage === "Interview completed")
    decision = publicDecisions.INTERVIEW_REJECTED;
  if (!decision) {
    if (["NEW", "SCREENING", "APPLIED"].includes(status))
      throw Error("Cannot reopen a submitted application");
    return;
  }
  const [stage, kind] = decision;
  if (!transition(a.publicStage, stage)) throw Error("Invalid transition");
  if (stage === a.publicStage) return;
  const changed = await tx.recruitmentApplication.updateMany({
    where: { id, publicStage: a.publicStage },
    data: { publicStage: stage },
  });
  if (!changed.count) throw Error("Application changed");
  if (terminal.includes(stage) || status === "COMPLETED") {
    await tx.candidateMessage.updateMany({
      where: { applicationId: id, visibleAt: { gt: new Date() } },
      data: { cancelled: true, delivery: "Cancelled" },
    });
    await tx.candidateInterview.updateMany({
      where: { applicationId: id, response: { not: "Completed" } },
      data: { response: status === "COMPLETED" ? "Completed" : "Cancelled" },
    });
  }
  if (kind) await notify(tx, id, kind, actorId);
}

// Claim once. An interrupted SMTP handoff requires manual inspection, never a blind replay.
export async function dispatch(organizationId?: string) {
  if (!emailNotificationsEnabled()) return 0;
  const now = new Date();
  await prisma.candidateMessage.updateMany({
    where: {
      application: { organizationId },
      delivery: "Sending",
      nextAttempt: { lt: now },
    },
    data: { delivery: "Unknown" },
  });
  const where = {
    ...visible(),
    application: { organizationId },
    delivery: "Queued",
    nextAttempt: { lte: now },
  };
  const due = await prisma.candidateMessage.findMany({
    where,
    take: 20,
    orderBy: { nextAttempt: "asc" },
    include: {
      application: {
        select: { candidate: { select: { email: true, notifyEmail: true } } },
      },
    },
  });
  let processed = 0;
  for (const m of due) {
    const claimed = await prisma.candidateMessage.updateMany({
      where: { ...where, id: m.id, attempts: m.attempts },
      data: {
        delivery: "Sending",
        nextAttempt: new Date(Date.now() + 300000),
        attempts: { increment: 1 },
      },
    });
    if (!claimed.count) continue;
    let delivery = "Disabled";
    const c = m.application.candidate;
    if (c?.notifyEmail) {
      try {
        await sendPortalMail(c.email, m.subject, m.body);
        delivery = "Accepted";
      } catch {
        delivery = m.attempts >= 2 ? "Failed" : "Queued";
      }
    }
    await prisma.candidateMessage.update({
      where: { id: m.id },
      data: {
        delivery,
        nextAttempt: new Date(Date.now() + 60000 * 5 ** m.attempts),
        deliveryHistory: {
          create: {
            outcome: delivery === "Queued" ? "Retry scheduled" : delivery,
          },
        },
      },
    });
    processed++;
  }
  return processed;
}
