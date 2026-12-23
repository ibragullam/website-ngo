import "server-only";

import { connection } from "next/server";

import { applicationStatusValues, employmentTypeValues, workplaceTypeValues } from "@/features/recruitment/validation";
import { prisma } from "@/lib/prisma";

type ApplicationStatusFilter = (typeof applicationStatusValues)[number];

function organizationSlug() {
  return process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan";
}

function startOfCurrentUtcDay() {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

export function activeJobs() {
  return {
    organization: { slug: organizationSlug(), deletedAt: null },
    status: "PUBLISHED" as const,
    deletedAt: null,
    OR: [{ closingAt: null }, { closingAt: { gte: startOfCurrentUtcDay() } }],
  };
}

export type JobParams = Record<string, string | string[] | undefined>;

export async function getPublishedJobs(params: JobParams, candidateId?: string) {
  await connection();
  const read = (key: string) => typeof params[key] === "string" ? params[key].trim().slice(0, 160) : "";
  const query = read("q").slice(0,100);
  const type = employmentTypeValues.find(x => x === read("type"));
  const mode = workplaceTypeValues.find(x => x === read("mode"));
  const deadline = read("until");
  const until = /^\d{4}-\d\d-\d\d$/.test(deadline) ? new Date(deadline) : undefined;
  const contains = (text: string) => ({ contains: text, mode: "insensitive" as const });
  const base = activeJobs();
  const saved = !!candidateId && read("saved") === "1";
  const where = {
    ...base,
    AND: [
      ...(query ? [{ OR: [{ jobCode: contains(query) }, { title: contains(query) }, { department: contains(query) }, { location: contains(query) }] }] : []),
      ...(read("country") ? [{ location: contains(read("country")) }] : []),
      ...(until && Number.isFinite(until.getTime()) ? [{ closingAt: { lte: until } }] : []),
    ],
    ...(saved ? { careerItems: { some: { candidateId, saved: true } } } : {}),
    department: read("team") || undefined, location: read("location") || undefined,
    employmentType: type, workplaceType: mode,
  };
  const [count, teams, locations] = await Promise.all([
    prisma.recruitmentJob.count({ where }),
    prisma.recruitmentJob.groupBy({ by: ["department"], where: base, orderBy: { department: "asc" } }),
    prisma.recruitmentJob.groupBy({ by: ["location"], where: base, orderBy: { location: "asc" } }),
  ]);
  const pages = Math.max(1, Math.ceil(count / 8));
  const page = Math.max(1, Math.min(pages, Math.floor(Number(read("page"))) || 1));
  const jobs = await prisma.recruitmentJob.findMany({
    where, take: 8, skip: (page - 1) * 8,
    select: {
      id: true, jobCode: true, title: true, slug: true, department: true, location: true,
      salaryRange: true, employmentType: true, workplaceType: true, summary: true,
      closingAt: true, publishedAt: true,
    },
    orderBy: [
      ...(read("sort") === "deadline" ? [{ closingAt: { sort: "asc" as const, nulls: "last" as const } }] : []),
      { publishedAt: "desc" }, { id: "desc" },
    ],
  });
  return { jobs, count, page, pages, teams, locations, saved, today: startOfCurrentUtcDay() };
}

export async function candidateJobState(candidateId: string | undefined, ids: string[]) {
  if (!candidateId || !ids.length) return { items: [], applications: [] };
  const where = { candidateId, jobId: { in: ids } };
  const [items, applications] = await Promise.all([
    prisma.candidateJobItem.findMany({ where, select: { jobId: true, saved: true, draft: true } }),
    prisma.recruitmentApplication.findMany({ where, select: { jobId: true } }),
  ]);
  return { items, applications };
}

export async function getPublishedJob(slug: string) {
  await connection();
  return prisma.recruitmentJob.findFirst({
    where: {
      organization: { slug: organizationSlug(), deletedAt: null },
      slug,
      status: "PUBLISHED",
      deletedAt: null,
      OR: [{ closingAt: null }, { closingAt: { gte: startOfCurrentUtcDay() } }],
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
      requirements: true, publishedAt:true,
      closingAt: true,
    },
  });
}

export async function getRecruitmentDashboard(organizationId: string) {
  const [
    openJobs,
    draftJobs,
    totalJobs,
    totalApplications,
    pendingReview,
    shortlisted,
    hired,
    recentApplications,
    byStatus,
  ] =
    await Promise.all([
      prisma.recruitmentJob.count({
        where: {
          organizationId,
          status: "PUBLISHED",
          deletedAt: null,
          OR: [{ closingAt: null }, { closingAt: { gte: startOfCurrentUtcDay() } }],
        },
      }),
      prisma.recruitmentJob.count({
        where: { organizationId, status: "DRAFT", deletedAt: null },
      }),
      prisma.recruitmentJob.count({
        where: { organizationId, deletedAt: null },
      }),
      prisma.recruitmentApplication.count({ where: { organizationId } }),
      prisma.recruitmentApplication.count({
        where: { organizationId, status: { in: ["APPLIED", "SCREENING", "NEW", "IN_REVIEW"] } },
      }),
      prisma.recruitmentApplication.count({
        where: { organizationId, status: "SHORTLISTED" },
      }),
      prisma.recruitmentApplication.count({
        where: { organizationId, status: "HIRED" },
      }),
      prisma.recruitmentApplication.findMany({
        where: { organizationId },
        select: {
          id: true,
          candidateName: true,
          email: true,
          status: true,
          aiScore: true,
          submittedAt: true,
          job: { select: { jobCode: true, title: true } },
        },
        orderBy: { submittedAt: "desc" },
        take: 8,
      }),
      prisma.recruitmentApplication.groupBy({
        by: ["status"],
        where: { organizationId },
        _count: { _all: true },
      }),
    ]);

  return {
    openJobs,
    draftJobs,
    totalJobs,
    totalApplications,
    pendingReview,
    shortlisted,
    hired,
    recentApplications,
    byStatus: Object.fromEntries(
      byStatus.map(({ status, _count }) => [status, _count._all])
    ),
  };
}

export async function getRecruitmentJobs(organizationId: string) {
  return prisma.recruitmentJob.findMany({
    where: { organizationId, deletedAt: null },
    select: {
      id: true,
      jobCode: true, title: true,
      slug: true,
      department: true,
      location: true,
      employmentType: true,
      status: true,
      closingAt: true,
      updatedAt: true,
      _count: { select: { applications: true } },
    },
    orderBy: [{ updatedAt: "desc" }],
  });
}

export function applicationFilter(
  organizationId: string, status?: ApplicationStatusFilter, search = "", jobId?: string
) {
  const query = search.trim().slice(0, 100);
  return {
      organizationId,
      ...(status ? { status } : {}),
      ...(jobId ? { jobId } : {}),
      ...(query
        ? {
            OR: [
              { candidateName: { contains: query, mode: "insensitive" as const } },
              { email: { contains: query, mode: "insensitive" as const } },
              {
                job: {
                  OR: [{ title: { contains: query, mode: "insensitive" as const } }, { jobCode: { contains: query, mode: "insensitive" as const } }],
                },
              },
            ],
          }
        : {}),
    };
}

export async function getRecruitmentApplications(
  organizationId: string, status?: ApplicationStatusFilter, search = "", jobId?: string,
  page = 1, pageSize = 50
) {
  return prisma.recruitmentApplication.findMany({
    where: applicationFilter(organizationId, status, search, jobId),
    skip: (page - 1) * pageSize,
    take: pageSize + 1,
    select: {
      id: true,
      candidateName: true,
      email: true,
      status: true,
      aiScore: true,
      submittedAt: true,
      job: { select: { jobCode: true, title: true } },
    },
    orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
  });
}

export async function getRecruitmentApplication(
  organizationId: string,
  applicationId: string
) {
  return prisma.recruitmentApplication.findFirst({
    where: { organizationId, id: applicationId },
    select: {
      id: true,
      candidateName: true,
      email: true,
      phone: true,
      coverLetter: true,
      attachments:{select:{id:true,name:true}},
      answers: true,
      status: true,
      aiScore: true,
      aiSummary: true,
      aiStrengths: true,
      aiGaps: true,
      aiRecommendation: true,
      aiScreenedAt: true,
      hrNotes: true,
      resumeFileName: true,
      resumeSizeBytes: true,
      submittedAt: true,
      job: { select: { jobCode: true, title: true } },
      events: {
        select: {
          id: true,
          fromStatus: true,
          toStatus: true,
          note: true,
          createdAt: true,
          actor: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });
}
