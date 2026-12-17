import {reviewStatus} from "./ai-policy";
import { logFailure } from "@/lib/operational-log";
import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "@/generated/prisma/client";
import { screenApplication } from "@/lib/ai-screener";
import {
  emailNotificationsEnabled,
  sendCandidateStatusEmail,
  sendHRApprovalEmail,
} from "@/lib/mailer";
import { prisma } from "@/lib/prisma";

const applicantStatusEmails = new Set([
  "SHORTLISTED",
  "INTERVIEW_APPROVED",
  "INTERVIEW_REJECTED",
  "HIRED",
  "REJECTED",
]);

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function moveToManualReview(applicationId: string, disabled=false) {
  await prisma.$transaction(async (transaction) => {
    const application = await transaction.recruitmentApplication.findUnique({
      where: { id: applicationId },
      select: { organizationId: true, status: true },
    });
    if (!application || application.status !== "SCREENING") return;

    const changed = await transaction.recruitmentApplication.updateMany({
      where: { id: applicationId, status: "SCREENING" },
      data: {
        status: "IN_REVIEW",
        aiSummary: "Automated screening did not complete. Manual review is required.",
      },
    });
    if (!changed.count) return;
    await transaction.recruitmentApplicationEvent.create({
      data: {
        applicationId,
        fromStatus: "SCREENING",
        toStatus: "IN_REVIEW",
        note: disabled?"Manual review required. Screening disabled.":"Automated screening failed. Manual review required.",
      },
    });
    await transaction.auditLog.create({
      data: {
        organizationId: application.organizationId,
        action: disabled?"recruitment.application.manual_review":"recruitment.application.screening_failed",
        entityType: "RecruitmentApplication",
        entityId: applicationId,
      },
    });
  });
}

export async function screenRecruitmentApplication(applicationId: string) {
  const application = await prisma.recruitmentApplication.findUnique({
    where: { id: applicationId },
    include: {
      candidate: { select: { fullName: true, email: true } },
      job: { select: { title: true, requirements: true } },
    },
  });
  if (!application || application.status !== "SCREENING" || !application.candidate) return;

  if(process.env.APP_ENV!=="production" || process.env.AI_SCREENING_ENABLED!=="true" || process.env.NGO_DEMO==="true") {
    await moveToManualReview(applicationId,true);
    return;
  }
  const answers = application.answers as {
    interest: string;
    experience: string;
    salaryRange: string;
  };
  let result;
  try {
    result = await screenApplication({
      jobTitle: application.job.title,
      jobRequirements: application.job.requirements,
      coverLetter: application.coverLetter,
      answers,
    });
  } catch (error) {
    logFailure("Recruitment AI screening failed.", error);
    await moveToManualReview(applicationId);
    return;
  }

  const status = reviewStatus(result);
  const notificationsEnabled = emailNotificationsEnabled();
  const token =
    status !== "SHORTLISTED" || !notificationsEnabled ? null : randomBytes(32).toString("hex");
  const notificationNote =
    status === "SHORTLISTED" && !notificationsEnabled
      ? "Email notifications are disabled; HR review is required."
      : null;
  const committed = await prisma.$transaction(async (transaction) => {
    const current = await transaction.recruitmentApplication.findUnique({
      where: { id: applicationId },
      select: { organizationId: true, status: true },
    });
    if (!current || current.status !== "SCREENING") return;

    const changed = await transaction.recruitmentApplication.updateMany({
      where: { id: applicationId, status: "SCREENING" },
      data: {
        status,
        aiScore: result.score,
        aiSummary: result.summary,
        aiStrengths: result.strengths,
        aiGaps: result.gaps,
        aiRecommendation: result.recommendation,
        aiScreenedAt: new Date(),
        hrTokenHash: token ? hashToken(token) : null,
        hrNotes: notificationNote,
      },
    });
    if (!changed.count) return false;
    await transaction.recruitmentApplicationEvent.create({
      data: {
        applicationId,
        fromStatus: "SCREENING",
        toStatus: status,
        note: [
          `AI recommendation: ${result.recommendation}.`,
          ...(notificationNote ? [notificationNote] : []),
        ].join(" "),
      },
    });
    await transaction.auditLog.create({
      data: {
        organizationId: current.organizationId,
        action: "recruitment.application.screened",
        entityType: "RecruitmentApplication",
        entityId: applicationId,
        metadata: { score: result.score, recommendation: result.recommendation },
      },
    });
    return true;
  });
  if (!committed) return;

  if (notificationsEnabled && status === "SHORTLISTED" && applicantStatusEmails.has(status)) {
    try {
      await sendCandidateStatusEmail({
        candidateEmail: application.candidate.email,
        candidateName: application.candidate.fullName,
        jobTitle: application.job.title,
        status,
      });
    } catch (error) {
      logFailure("Could not send candidate screening status email.", error);
    }
  }

  if (token) {
    try {
      await sendHRApprovalEmail({
        token,
        applicationId,
        candidateName: application.candidate.fullName,
        jobTitle: application.job.title,
        result,
      });
    } catch (error) {
      logFailure("Could not send the HR screening email.", error);
      await prisma.$transaction(async (transaction) => {
        const current = await transaction.recruitmentApplication.findUnique({
          where: { id: applicationId },
          select: { organizationId: true, status: true },
        });
        if (!current) return;
        const note = "HR notification failed; manual follow-up is required.";
        const cleared = await transaction.recruitmentApplication.updateMany({
          where: { id: applicationId, status: "SHORTLISTED", hrTokenHash: hashToken(token), hrActionAt: null },
          data: { hrTokenHash: null, hrNotes: note },
        });
        if (!cleared.count) return;
        await transaction.recruitmentApplicationEvent.create({
          data: {
            applicationId,
            fromStatus: current.status,
            toStatus: current.status,
            note,
          },
        });
        await transaction.auditLog.create({
          data: {
            organizationId: current.organizationId,
            action: "recruitment.application.hr_email_failed",
            entityType: "RecruitmentApplication",
            entityId: applicationId,
          },
        });
      });
    }
  }
}

export async function updateApplicationFromHrToken(
  token: string,
  action: "approve" | "reject"
) {
  const application = await prisma.recruitmentApplication.findUnique({
    where: { hrTokenHash: hashToken(token) },
    select: {
      id: true,
      organizationId: true,
      status: true,
      hrActionAt: true,
      candidateName: true,
      email: true,
      job: { select: { title: true } },
    },
  });
  if (!application) return { result: "invalid" as const };
  if (application.hrActionAt) return { result: "already-actioned" as const };

  const status = action === "approve" ? "INTERVIEW_APPROVED" : "INTERVIEW_REJECTED";
  const updated = await prisma.$transaction(async (transaction) => {
    const changed = await transaction.recruitmentApplication.updateMany({
      where: {
        id: application.id, hrActionAt: null, hrTokenHash: hashToken(token),
        status: "SHORTLISTED",
        aiScreenedAt: { gt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      data: { status, hrActionAt: new Date() },
    });
    if (!changed.count) return false;

    await transaction.recruitmentApplicationEvent.create({
      data: {
        applicationId: application.id,
        fromStatus: application.status,
        toStatus: status,
        note: "HR decision submitted using the approval link.",
      },
    });
    await transaction.auditLog.create({
      data: {
        organizationId: application.organizationId,
        action: `recruitment.application.hr_${action}`,
        entityType: "RecruitmentApplication",
        entityId: application.id,
      },
    });
    return true;
  });

  if (!updated) return { result: "invalid" as const };
  try {
    await sendCandidateStatusEmail({
      candidateEmail: application.email,
      candidateName: application.candidateName,
      jobTitle: application.job.title,
      status,
    });
  } catch (error) {
    logFailure("Could not send HR decision status email.", error);
    return { result: "updated-email-failed" as const };
  }
  return { result: "updated" as const };
}

export function isUniqueConstraintError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}
