import { logFailure } from "@/lib/operational-log";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";

import {
  applicationStatusSchema,
  applicationStatusValues,
} from "@/features/recruitment/validation";
import { sendCandidateStatusEmail } from "@/lib/mailer";
import { getRecruitmentApiPrincipal, isSameOriginMutation } from "@/lib/recruitment-api";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };
const emailStatuses = new Set([
  "SHORTLISTED",
  "INTERVIEW_APPROVED",
  "INTERVIEW_REJECTED",
  "HIRED",
  "REJECTED",
]);

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const { principal, response } = await getRecruitmentApiPrincipal("manage");
  if (!principal) {
    return response ?? NextResponse.json({ error: "Recruitment management access required." }, { status: 401 });
  }

  const { id } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Provide valid JSON." }, { status: 400 });
  }
  const parsedBody = z.object({
    status: z.enum(applicationStatusValues),
    hrNotes: z.string().trim().max(2_000).optional(),
  }).safeParse(body);
  if (!parsedBody.success) {
    return NextResponse.json({ error: "Choose a valid application status and note." }, { status: 400 });
  }
  const parsed = applicationStatusSchema.safeParse({
    applicationId: id,
    status: parsedBody.data.status,
    note: parsedBody.data.hrNotes ?? "",
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose a valid application status and note." }, { status: 400 });
  }

  const application = await prisma.recruitmentApplication.findFirst({
    where: { id: parsed.data.applicationId, organizationId: principal.organizationId },
    select: {
      id: true,
      status: true,
      organizationId: true,
      candidateName: true,
      email: true,
      job: { select: { title: true } },
    },
  });
  if (!application) return NextResponse.json({ error: "Application not found." }, { status: 404 });

  const statusChanged = application.status !== parsed.data.status;
  const note = parsed.data.note || null;
  const saved = await prisma.$transaction(async (transaction) => {
    const changed = await transaction.recruitmentApplication.updateMany({
      where: { id: application.id, status: application.status },
      data: {
        status: parsed.data.status,
        ...(statusChanged ? { hrTokenHash: null } : {}),
        ...(parsedBody.data.hrNotes !== undefined
          ? { hrNotes: parsedBody.data.hrNotes || null }
          : {}),
      },
    });
    if (!changed.count) return false;
    if (statusChanged || note) {
      await transaction.recruitmentApplicationEvent.create({
        data: {
          applicationId: application.id,
          actorId: principal.userId,
          fromStatus: application.status,
          toStatus: parsed.data.status,
          note,
        },
      });
      await transaction.auditLog.create({
        data: {
          organizationId: application.organizationId,
          actorId: principal.userId,
          action: statusChanged
            ? "recruitment.application.status_changed"
            : "recruitment.application.note_added",
          entityType: "RecruitmentApplication",
          entityId: application.id,
          metadata: { from: application.status, to: parsed.data.status },
        },
      });
    }
    return true;
  });
  if (!saved) return NextResponse.json({ error: "Application changed. Refresh and retry." }, { status: 409 });

  let emailStatus: "not-needed" | "sent" | "failed" = "not-needed";
  if (statusChanged && emailStatuses.has(parsed.data.status)) {
    try {
      await sendCandidateStatusEmail({
        candidateEmail: application.email,
        candidateName: application.candidateName,
        jobTitle: application.job.title,
        status: parsed.data.status as
          | "SHORTLISTED"
          | "INTERVIEW_APPROVED"
          | "INTERVIEW_REJECTED"
          | "HIRED"
          | "REJECTED",
      });
      emailStatus = "sent";
    } catch (error) {
      emailStatus = "failed";
      logFailure("Could not send candidate status email.", error);
    }
  }

  revalidatePath("/admin/recruitment");
  revalidatePath("/admin/recruitment/applications");
  revalidatePath(`/admin/recruitment/applications/${application.id}`);
  return NextResponse.json({ id: application.id, status: parsed.data.status, emailStatus });
}
