import { notify,owned } from "@/features/portal/service";
import { screeningAnswers, maxUpload } from "@/features/recruitment/profile";
import { logFailure } from "@/lib/operational-log";
import { Prisma } from "@/generated/prisma/client";
import { after } from "next/server";
import { NextResponse } from "next/server";

import { allowRecruitmentAttempt } from "@/features/recruitment/rate-limit";
import { screenRecruitmentApplication } from "@/features/recruitment/screening-service";
import { storeResume, removeResume } from "@/features/recruitment/storage";
import { candidateApplicationSchema } from "@/features/recruitment/validation";
import { getCandidatePrincipal } from "@/lib/candidate-auth";
import { prisma } from "@/lib/prisma";
import { isSameOriginMutation } from "@/lib/recruitment-api";

const SLUG_OR_ORG = process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan";

function parseProfile(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if(process.env.NGO_DEMO==="true") return Response.json({error:"Applications are disabled in preview."},{status:403});
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const candidate = await getCandidatePrincipal();
  if (!candidate) {
    return NextResponse.json({ error: "Candidate sign-in is required." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Provide a valid multipart application." }, { status: 400 });
  }
  const parsed = candidateApplicationSchema.safeParse({
    jobId: formData.get("jobId"),
    coverLetter: formData.get("coverLetter"),
    profile: parseProfile(formData.get("profile")),
    consent: formData.get("consent"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the application fields and try again." }, { status: 400 });
  }

  const { profile, coverLetter } = parsed.data;
  const certificate = formData.get("certificate");
  if (certificate !== null && !(certificate instanceof File)) return new Response(null, {status:400});
  const extra=formData.getAll("document").map(String);
  if(extra.length>20||extra.some(id=>!/^[a-f0-9-]{36}$/i.test(id))||
    (extra.length && await prisma.candidateFile.count({where:{candidateId:candidate.id,id:{in:extra}}})!==extra.length))
    return new Response(null,{status:400});
  const resume = formData.get("resume");
  if (!(resume instanceof File) || resume.size === 0 || resume.size + (certificate?.size ?? 0) > maxUpload) {
    return NextResponse.json({ error: "Upload a resume. The combined limit is 5 MB." }, { status: 400 });
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const job = await prisma.recruitmentJob.findFirst({
    where: {
      id: parsed.data.jobId,
      organization: { slug: SLUG_OR_ORG, deletedAt: null },
      status: "PUBLISHED",
      deletedAt: null,
      OR: [{ closingAt: null }, { closingAt: { gte: today } }],
    },
    select: { id: true, organizationId: true },
  });
  if (!job) {
    return NextResponse.json({ error: "This job is no longer accepting applications." }, { status: 404 });
  }

  if (
    !(await allowRecruitmentAttempt(
      "candidate-application",
      `${candidate.id}:${job.id}`,
      3,
      60 * 60 * 1000
    ))
  ) {
    return NextResponse.json({ error: "Too many applications for this role. Try again later." }, { status: 429 });
  }

  const files: NonNullable<Awaited<ReturnType<typeof storeResume>>>[] = [];
  try {
    for (const file of certificate ? [resume,certificate] : [resume]) {
      const saved = await storeResume(file);
      if (!saved) {
        for (const prior of files) await removeResume(prior.absolutePath);
        return NextResponse.json({error:"Invalid attachment."},{status:400});
      }
      files.push(saved);
    }
    const [storedResume, cert] = files;
    const application = await prisma.$transaction(async (transaction) => {
      const created = await transaction.recruitmentApplication.create({
        data: {
          organizationId: job.organizationId,
          jobId: job.id,
          candidateId: candidate.id,
          attachments:{connect:extra.map(id=>({id}))},
          candidateName: [profile.firstName,profile.middleName,profile.lastName].filter(Boolean).join(" "),
          email: profile.email,
          phone: profile.phone,
          coverLetter: parsed.data.coverLetter,
          answers: {
            ...screeningAnswers(profile,coverLetter), profile,
            ...(cert ? { certificateKey: cert.objectKey } : {}),
          },
          resumeObjectKey: storedResume.objectKey,
          resumeFileName: storedResume.fileName,
          resumeSizeBytes: storedResume.sizeBytes,
          consentAt: new Date(),
          status: "SCREENING",
          events: { create: { toStatus: "SCREENING" } },
        },
        select: { id: true },
      });

      await transaction.candidateJobItem.updateMany({
        where: { candidateId: candidate.id, jobId: job.id },
        data: { draft: Prisma.DbNull, saved: false },
      });
      await transaction.auditLog.create({
        data: {
          organizationId: job.organizationId,
          action: "recruitment.application.submitted",
          entityType: "RecruitmentApplication",
          entityId: created.id,
          metadata: { jobId: job.id, candidateId: candidate.id },
        },
      });
      await notify(transaction,created.id,"acknowledgment");
      return created;
    });

    after(async () => {
      try {
        await screenRecruitmentApplication(application.id);
      } catch (error) {
        logFailure("Could not complete post-response recruitment screening.", error);
      }
    });
    return NextResponse.json({ id: application.id, status: "Received" }, { status: 201 });
  } catch (error) {
    for (const file of files) try {
      await removeResume(file.absolutePath);
    } catch (cleanupError) {
      if (!(cleanupError instanceof Error && "code" in cleanupError && cleanupError.code === "ENOENT")) {
        logFailure("Could not remove an unclaimed candidate resume.", cleanupError);
      }
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json({ error: "You have already applied for this role." }, { status: 409 });
    }
    logFailure("Candidate application submission failed.", error);
    return NextResponse.json({ error: "Could not submit your application." }, { status: 500 });
  }
}

export async function GET() {
  const candidate = await getCandidatePrincipal();
  if (!candidate) {
    return NextResponse.json({ error: "Candidate sign-in is required." }, { status: 401 });
  }

  const applications = await prisma.recruitmentApplication.findMany({
    where: owned(candidate.id),
    select: {
      id: true,
      publicStage: true,
      submittedAt: true,
      job: {
        select: {
          jobCode: true, title: true,
          department: true,
          slug: true,
        },
      },
    },
    orderBy: { submittedAt: "desc" },
  });
  return NextResponse.json(applications.map(({publicStage,...item})=>({...item,status:publicStage})));
}
