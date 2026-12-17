"use server";

import { logFailure } from "@/lib/operational-log";
import { Prisma } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  applicationStatusSchema,
  jobFormSchema,
} from "@/features/recruitment/validation";
import { prisma } from "@/lib/prisma";
import { sendCandidateStatusEmail } from "@/lib/mailer";
import { requireRecruitmentManage } from "@/lib/recruitment-auth";

import {protectSlug} from "@/lib/slug-history";
import {validSlug} from "@/lib/navigation";


function closingDate(value: string | undefined) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? null
    : date;
}

function generatedSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 140);
}

function isUniqueConstraintError(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export type JobActionState = { error: string | null };

export async function saveRecruitmentJob(
  _previous: JobActionState,
  formData: FormData
): Promise<JobActionState> {
  const principal = await requireRecruitmentManage();
  const rawId = formData.get("id");
  const id = typeof rawId === "string" && rawId ? rawId : null;
  if (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return { error: "That job posting is not valid." };
  }
  const parsed = jobFormSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") ?? "",
    department: formData.get("department"),
    location: formData.get("location"),
    salaryRange: formData.get("salaryRange") ?? "",
    employmentType: formData.get("employmentType"),
    workplaceType: formData.get("workplaceType"),
    summary: formData.get("summary"),
    description: formData.get("description"),
    responsibilities: formData.get("responsibilities"),
    requirements: formData.get("requirements"),
    closingAt: formData.get("closingAt") ?? "",
    status: formData.get("status"),
  });
  if (!parsed.success) return { error: "Check each required field and try again." };

  const baseSlug = parsed.data.slug || generatedSlug(parsed.data.title);
  if (!baseSlug || !validSlug(baseSlug)) {
    return { error: "Use a simple URL slug with lowercase letters, numbers, and hyphens." };
  }

  const closingAt = closingDate(parsed.data.closingAt);
  if (parsed.data.closingAt && !closingAt) {
    return { error: "Enter a valid application closing date." };
  }
  if (closingAt && closingAt < new Date(new Date().toISOString().slice(0, 10))) {
    return { error: "The application deadline cannot be in the past." };
  }

  let slug = baseSlug;
  let suffix = 2;
  while (true) {
    const existing = await prisma.recruitmentJob.findFirst({
      where: {
        organizationId: principal.organizationId,
        slug,
        ...(id ? { id: { not: id } } : {}),
      },
      select: { id: true },
    });
    if (!existing) break;
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const status = parsed.data.status;
  try {
    await prisma.$transaction(async (transaction) => {
      let jobId = id;
      if (id) {
        const existing = await transaction.recruitmentJob.findFirst({
          where: { id, organizationId: principal.organizationId, deletedAt: null },
          select: { id: true, status: true, slug:true,publishedAt:true },
        });
        if (!existing) throw new Error("Recruitment job not found.");
        if(!parsed.data.slug)slug=existing.slug;
        await protectSlug(transaction,principal.organizationId,"job","",slug,existing);
        await transaction.recruitmentJob.update({
          where: { id: existing.id },
          data: {
            title: parsed.data.title,
            slug,
            department: parsed.data.department,
            location: parsed.data.location,
            salaryRange: parsed.data.salaryRange || null,
            employmentType: parsed.data.employmentType,
            workplaceType: parsed.data.workplaceType,
            summary: parsed.data.summary,
            description: parsed.data.description,
            responsibilities: parsed.data.responsibilities,
            requirements: parsed.data.requirements,
            status,
            closingAt,
            publishedAt:
              status === "PUBLISHED" && existing.status !== "PUBLISHED"
                ? new Date()
                : undefined,
          },
        });
      } else {
        await protectSlug(transaction,principal.organizationId,"job","",slug);
        const created = await transaction.recruitmentJob.create({
          data: {
            organizationId: principal.organizationId,
            createdById: principal.userId,
            title: parsed.data.title,
            slug,
            department: parsed.data.department,
            location: parsed.data.location,
            salaryRange: parsed.data.salaryRange || null,
            employmentType: parsed.data.employmentType,
            workplaceType: parsed.data.workplaceType,
            summary: parsed.data.summary,
            description: parsed.data.description,
            responsibilities: parsed.data.responsibilities,
            requirements: parsed.data.requirements,
            status,
            closingAt,
            publishedAt: status === "PUBLISHED" ? new Date() : null,
          },
          select: { id: true },
        });
        jobId = created.id;
      }

      await transaction.auditLog.create({
        data: {
          organizationId: principal.organizationId,
          actorId: principal.userId,
          action: id ? "recruitment.job.updated" : "recruitment.job.created",
          entityType: "RecruitmentJob",
          entityId: jobId,
          metadata: { status },
        },
      });
    });
  } catch (error) {
    if (isUniqueConstraintError(error)||error instanceof Error&&error.message==="Reserved former URL") {
      return { error: "That job URL is already in use. Try a different one." };
    }
    if (error instanceof Error && error.message === "Recruitment job not found.") {
      return { error: "That job posting no longer exists." };
    }
    logFailure("Recruitment job save failed.", error);
    return { error: "Could not save this job. Please try again." };
  }

  revalidatePath("/admin/recruitment");
  revalidatePath("/admin/recruitment/jobs");
  revalidatePath("/en/work-with-us/careers");
  revalidatePath("/sw/work-with-us/careers");
  revalidatePath("/fr/work-with-us/careers");
  redirect("/admin/recruitment/jobs");
}

export type ApplicationActionState = { error: string | null; warning?: string | null };

export async function updateRecruitmentApplicationStatus(
  _previous: ApplicationActionState,
  formData: FormData
): Promise<ApplicationActionState> {
  const principal = await requireRecruitmentManage();
  const parsed = applicationStatusSchema.safeParse({
    applicationId: formData.get("applicationId"),
    status: formData.get("status"),
    note: formData.get("note") ?? "",
  });
  if (!parsed.success) return { error: "Choose a valid application stage." };

  let notification: {
    candidateName: string;
    email: string;
    jobTitle: string;
    status: "SHORTLISTED" | "INTERVIEW_APPROVED" | "INTERVIEW_REJECTED" | "HIRED" | "REJECTED";
  } | null;
  try {
    notification = await prisma.$transaction(async (transaction) => {
      const application = await transaction.recruitmentApplication.findFirst({
        where: {
          id: parsed.data.applicationId,
          organizationId: principal.organizationId,
        },
        select: {
          id: true,
          status: true,
          candidateName: true,
          email: true,
          job: { select: { title: true } },
        },
      });
      if (!application) throw new Error("Application not found.");

      if (application.status === parsed.data.status && !parsed.data.note) return null;

      const statusChanged = application.status !== parsed.data.status;
      const changed = await transaction.recruitmentApplication.updateMany({
        where: { id: application.id, status: application.status },
        data: {
          ...(statusChanged ? { status: parsed.data.status, hrTokenHash: null } : {}),
          ...(parsed.data.note ? { hrNotes: parsed.data.note } : {}),
        },
      });

      if (!changed.count) throw new Error("Application changed during review.");
      await transaction.recruitmentApplicationEvent.create({
        data: {
          applicationId: application.id,
          actorId: principal.userId,
          fromStatus: application.status,
          toStatus: parsed.data.status,
          note: parsed.data.note || null,
        },
      });
      await transaction.auditLog.create({
        data: {
          organizationId: principal.organizationId,
          actorId: principal.userId,
          action:
            application.status === parsed.data.status
              ? "recruitment.application.note_added"
              : "recruitment.application.status_changed",
          entityType: "RecruitmentApplication",
          entityId: application.id,
          metadata: { from: application.status, to: parsed.data.status },
        },
      });
      if (
        statusChanged &&
        ["SHORTLISTED", "INTERVIEW_APPROVED", "INTERVIEW_REJECTED", "HIRED", "REJECTED"].includes(
          parsed.data.status
        )
      ) {
        return {
          candidateName: application.candidateName,
          email: application.email,
          jobTitle: application.job.title,
          status: parsed.data.status as
            | "SHORTLISTED"
            | "INTERVIEW_APPROVED"
            | "INTERVIEW_REJECTED"
            | "HIRED"
            | "REJECTED",
        };
      }
      return null;
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Application not found.") {
      return { error: "That application no longer exists." };
    }
    logFailure("Recruitment application update failed.", error);
    return { error: "Could not update the application. Please try again." };
  }

  let warning: string | null = null;
  if (notification) {
    try {
      await sendCandidateStatusEmail({
        candidateEmail: notification.email,
        candidateName: notification.candidateName,
        jobTitle: notification.jobTitle,
        status: notification.status,
      });
    } catch (error) {
      logFailure("Could not send candidate status email.", error);
      warning = "The status was saved, but the candidate email could not be sent.";
    }
  }

  revalidatePath("/admin/recruitment");
  revalidatePath("/admin/recruitment/applications");
  revalidatePath(`/admin/recruitment/applications/${parsed.data.applicationId}`);
  return { error: null, warning };
}
