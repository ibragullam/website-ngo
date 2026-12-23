import { logFailure } from "@/lib/operational-log";
import {protectSlug} from "@/lib/slug-history";
import {validSlug} from "@/lib/navigation";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import {
  jobFormSchema,
  jobIdSchema,
} from "@/features/recruitment/validation";
import { getRecruitmentApiPrincipal, isSameOriginMutation } from "@/lib/recruitment-api";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

function parseClosingDate(value: string | undefined) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? null
    : date;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const parsedId = jobIdSchema.safeParse(id);
  if (!parsedId.success) return new Response(null, { status: 404 });

  const job = await prisma.recruitmentJob.findFirst({
    where: {
      id: parsedId.data,
      organization: {
        slug: process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan",
        deletedAt: null,
      },
      status: "PUBLISHED",
      deletedAt: null,
      OR: [{ closingAt: null }, { closingAt: { gte: new Date(new Date().toISOString().slice(0, 10)) } }],
    },
    select: {
      id: true,
      jobCode: true, title: true,
      slug: true,
      department: true,
      location: true,
      salaryRange: true,
      employmentType: true,
      workplaceType: true,
      summary: true,
      description: true,
      responsibilities: true,
      requirements: true,
      closingAt: true,
      _count: { select: { applications: true } },
    },
  });
  return job
    ? NextResponse.json(job)
    : NextResponse.json({ error: "Job not found." }, { status: 404 });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const { principal, response } = await getRecruitmentApiPrincipal("manage");
  if (!principal) {
    return response ?? NextResponse.json({ error: "Recruitment access required." }, { status: 401 });
  }
  if (response) return response;

  const { id } = await params;
  const parsedId = jobIdSchema.safeParse(id);
  if (!parsedId.success) return NextResponse.json({ error: "Job not found." }, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Provide valid JSON." }, { status: 400 });
  }
  const parsed = jobFormSchema.partial().safeParse(body);
  if (!parsed.success || Object.keys(parsed.data ?? {}).length === 0) {
    return NextResponse.json({ error: "Provide at least one valid job field." }, { status: 400 });
  }
  if (
    parsed.data.slug &&
    !validSlug(parsed.data.slug)
  ) {
    return NextResponse.json({ error: "Enter a valid job URL slug." }, { status: 400 });
  }

  const closingAt = parsed.data.closingAt === undefined
    ? undefined
    : parseClosingDate(parsed.data.closingAt);
  if (parsed.data.closingAt && !closingAt) {
    return NextResponse.json({ error: "Enter a valid application deadline." }, { status: 400 });
  }
  if (closingAt && closingAt < new Date(new Date().toISOString().slice(0, 10))) {
    return NextResponse.json({ error: "The application deadline cannot be in the past." }, { status: 400 });
  }

  const existing = await prisma.recruitmentJob.findFirst({
    where: { id: parsedId.data, organizationId: principal.organizationId, deletedAt: null },
    select: { id: true, status: true,slug:true,publishedAt:true },
  });
  if (!existing) return NextResponse.json({ error: "Job not found." }, { status: 404 });

  try {
    const job = await prisma.$transaction(async (transaction) => {
      await protectSlug(transaction,principal.organizationId,"job","",parsed.data.slug||existing.slug,existing);
      const updated = await transaction.recruitmentJob.update({
        where: { id: existing.id },
        data: {
          ...parsed.data, slug:parsed.data.slug||existing.slug,
          ...(parsed.data.salaryRange !== undefined
            ? { salaryRange: parsed.data.salaryRange || null }
            : {}),
          ...(parsed.data.closingAt !== undefined ? { closingAt } : {}),
          ...(parsed.data.status === "PUBLISHED" && existing.status !== "PUBLISHED"
            ? { publishedAt: new Date() }
            : {}),
        },
        select: { id: true, jobCode: true, title: true, slug: true, status: true },
      });
      await transaction.auditLog.create({
        data: {
          organizationId: principal.organizationId,
          actorId: principal.userId,
          action: "recruitment.job.updated",
          entityType: "RecruitmentJob",
          entityId: updated.id,
          metadata: { status: updated.status },
        },
      });
      return updated;
    });
    revalidatePath("/admin/recruitment/jobs");
    revalidatePath("/en/work-with-us/careers");
    revalidatePath("/sw/work-with-us/careers");
    revalidatePath("/fr/work-with-us/careers");
    return NextResponse.json(job);
  } catch (error) {
    if(error instanceof Error&&("code" in error&&error.code==="P2002"||error.message==="Reserved former URL"))return NextResponse.json({error:"That URL is already in use or reserved."},{status:409});
    logFailure("Could not update recruitment job.", error);
    return NextResponse.json({ error: "Could not update this job." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const { principal, response } = await getRecruitmentApiPrincipal("manage");
  if (response || !principal) return response;

  const { id } = await params;
  const parsedId = jobIdSchema.safeParse(id);
  if (!parsedId.success) return NextResponse.json({ error: "Job not found." }, { status: 404 });

  const job = await prisma.recruitmentJob.findFirst({
    where: { id: parsedId.data, organizationId: principal.organizationId, deletedAt: null },
    select: { id: true },
  });
  if (!job) return NextResponse.json({ error: "Job not found." }, { status: 404 });

  await prisma.$transaction(async (transaction) => {
    await transaction.recruitmentJob.update({
      where: { id: job.id },
      data: { deletedAt: new Date(), status: "ARCHIVED" },
    });
    await transaction.auditLog.create({
      data: {
        organizationId: principal.organizationId,
        actorId: principal.userId,
        action: "recruitment.job.archived",
        entityType: "RecruitmentJob",
        entityId: job.id,
      },
    });
  });
  revalidatePath("/admin/recruitment/jobs");
  revalidatePath("/en/work-with-us/careers");
  revalidatePath("/sw/work-with-us/careers");
  revalidatePath("/fr/work-with-us/careers");
  return NextResponse.json({ id: job.id, deleted: true });
}
