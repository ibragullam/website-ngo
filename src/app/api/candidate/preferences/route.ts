import { getCandidatePrincipal } from "@/lib/candidate-auth";
import { prisma } from "@/lib/prisma";
import { isSameOriginMutation } from "@/lib/recruitment-api";
import { activeJobs } from "@/features/recruitment/data";
import { preferenceSchema } from "@/features/recruitment/preferences";
import { allowRecruitmentAttempt } from "@/features/recruitment/rate-limit";
import { alertToken } from "@/features/recruitment/alerts";
import { jobAlertsAvailable, sendVacancyEmail } from "@/lib/mailer";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) return new Response(null, { status: 403 });
  const candidate = await getCandidatePrincipal();
  if (!candidate) return new Response(null, { status: 401 });
  if (Number(request.headers.get("content-length")) > 32000) return new Response(null, { status: 413 });
  const parsed = preferenceSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const candidateId = candidate.id;
  const input = parsed.data;
  if (input.kind === "alerts") {
    if (input.enabled && !jobAlertsAvailable()) return new Response(null, { status: 503 });
    if (input.enabled && !(await allowRecruitmentAttempt("job-alert", candidateId, 3, 3600000))) {
      return new Response(null, { status: 429 });
    }
    const org = await prisma.organization.findFirst({ where: activeJobs().organization, select: { id: true } });
    if (!org) return new Response(null, { status: 404 });
    const key = { candidateId, organizationId: org.id };
    const now = new Date();
    const data = { enabled: false, locale: input.locale, since: now, deliveredThrough: now, leaseUntil: null };
    await prisma.candidateJobAlert.upsert({
      where: { candidateId_organizationId: key }, create: { ...key, ...data }, update: data,
    });
    if (input.enabled) {
      await sendVacancyEmail(candidate.email, input.locale, { token: alertToken(candidateId, org.id, now) });
    }
  } else {
    const key = { candidateId, jobId: input.jobId };
    if (input.kind === "save" && !input.enabled) {
      await prisma.candidateJobItem.updateMany({ where: key, data: { saved: false } });
      return new Response(null, { status: 204 });
    }
    const job = await prisma.recruitmentJob.findFirst({
      where: { ...activeJobs(), id: input.jobId, applications: { none: { candidateId } } },
      select: { id: true },
    });
    if (!job) return new Response(null, { status: 409 });
    const data = input.kind === "save" ? { saved: true } : { draft: input.draft };
    await prisma.candidateJobItem.upsert({
      where: { candidateId_jobId: key }, create: { ...key, ...data }, update: data,
    });
  }
  return new Response(null, { status: 204 });
}
