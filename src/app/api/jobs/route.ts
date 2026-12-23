import { logFailure } from "@/lib/operational-log";
import {protectSlug} from "@/lib/slug-history";
import {validSlug} from "@/lib/navigation";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { employmentTypeValues, jobFormSchema } from "@/features/recruitment/validation";
import { getRecruitmentApiPrincipal, isSameOriginMutation } from "@/lib/recruitment-api";
import { prisma } from "@/lib/prisma";

const organizationSlug = () =>
  process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan";

function makeSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 140);
}

function parseClosingDate(value: string | undefined) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value
    ? null
    : date;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim().slice(0, 100) || "";
  const department = url.searchParams.get("dept")?.trim().slice(0, 100) || "";
  const rawType = url.searchParams.get("type") || "";
  const type = employmentTypeValues.find((value) => value === rawType);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const jobs = await prisma.recruitmentJob.findMany({
    where: {
      organization: { slug: organizationSlug(), deletedAt: null },
      status: "PUBLISHED",
      deletedAt: null,
      OR: [{ closingAt: null }, { closingAt: { gte: today } }],
      ...(type ? { employmentType: type } : {}),
      ...(department
        ? { department: { equals: department, mode: "insensitive" as const } }
        : {}),
      ...(query
        ? {
            AND: {
              OR: [
                { jobCode: { contains: query, mode: "insensitive" as const } }, { title: { contains: query, mode: "insensitive" as const } },
                { department: { contains: query, mode: "insensitive" as const } },
                { location: { contains: query, mode: "insensitive" as const } },
              ],
            },
          }
        : {}),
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
      closingAt: true,
      _count: { select: { applications: true } },
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: 100,
  });
  return NextResponse.json(jobs);
}

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const { principal, response } = await getRecruitmentApiPrincipal("manage");
  if (!principal) {
    return response ?? NextResponse.json({ error: "Recruitment access required." }, { status: 401 });
  }
  if (response) return response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Provide valid JSON." }, { status: 400 });
  }
  const parsed = jobFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Check the required job fields." }, { status: 400 });
  }

  const slug = parsed.data.slug || makeSlug(parsed.data.title);
  if (!slug || !validSlug(slug)) {
    return NextResponse.json({ error: "Enter a valid job URL slug." }, { status: 400 });
  }
  const closingAt = parseClosingDate(parsed.data.closingAt);
  if (parsed.data.closingAt && !closingAt) {
    return NextResponse.json({ error: "Enter a valid application deadline." }, { status: 400 });
  }
  if (closingAt && closingAt < new Date(new Date().toISOString().slice(0, 10))) {
    return NextResponse.json({ error: "The application deadline cannot be in the past." }, { status: 400 });
  }

  try {
    const job = await prisma.$transaction(async (transaction) => {
      const existing = await transaction.recruitmentJob.findFirst({
        where: { organizationId: principal.organizationId, slug },
        select: { id: true },
      });
      if (existing) throw new Error("JOB_SLUG_TAKEN");

      await protectSlug(transaction,principal.organizationId,"job","",slug);
      const created = await transaction.recruitmentJob.create({
        data: {
          organizationId: principal.organizationId,
          createdById: principal.userId,
          ...parsed.data,
          slug,
          salaryRange: parsed.data.salaryRange || null,
          closingAt,
          publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
        },
        select: { id: true, jobCode: true, title: true, slug: true, status: true },
      });
      await transaction.auditLog.create({
        data: {
          organizationId: principal.organizationId,
          actorId: principal.userId,
          action: "recruitment.job.created",
          entityType: "RecruitmentJob",
          entityId: created.id,
          metadata: { status: created.status },
        },
      });
      return created;
    });

    revalidatePath("/admin/recruitment/jobs");
    revalidatePath("/en/work-with-us/careers");
    revalidatePath("/sw/work-with-us/careers");
    revalidatePath("/fr/work-with-us/careers");
    return NextResponse.json(job, { status: 201 });
  } catch (error) {
    if(error instanceof Error&&("code" in error&&error.code==="P2002"||error.message==="Reserved former URL"))return NextResponse.json({error:"That URL is already in use or reserved."},{status:409});
    if (error instanceof Error && error.message === "JOB_SLUG_TAKEN") {
      return NextResponse.json({ error: "That job URL is already in use." }, { status: 409 });
    }
    logFailure("Could not create recruitment job.", error);
    return NextResponse.json({ error: "Could not create this job." }, { status: 500 });
  }
}
