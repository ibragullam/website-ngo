import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { isLocale } from "@/lib/locales";
import { jobAlertsAvailable, sendVacancyEmail } from "@/lib/mailer";
import { activeJobs } from "@/features/recruitment/data";

export async function POST(request: Request) {
  if (!jobAlertsAvailable()) return new Response(null, { status: 503 });
  const expected = Buffer.from("Bearer " + process.env.JOB_ALERT_SECRET!.trim());
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  if (actual.length !== expected.length || !timingSafeEqual(expected, actual)) return new Response(null, { status: 401 });
  const now = new Date();
  const due = await prisma.candidateJobAlert.findMany({
    where: {
      organization: activeJobs().organization, enabled: true,
      deliveredThrough: { lt: new Date(now.getTime() - 3600000) },
      OR: [{ leaseUntil: null }, { leaseUntil: { lt: now } }],
    },
    orderBy: { deliveredThrough: "asc" }, take: 25,
    include: { candidate: { select: { email: true } } },
  });
  let sent = 0, failed = 0;
  for (const { candidateId, organizationId, candidate, locale, deliveredThrough, leaseUntil } of due) {
    const key = { candidateId, organizationId, enabled: true, deliveredThrough };
    const lease = new Date(Date.now() + 600000);
    const claim = await prisma.candidateJobAlert.updateMany({ where: { ...key, leaseUntil }, data: { leaseUntil: lease } });
    if (!claim.count) continue;
    try {
      const jobs = await prisma.recruitmentJob.findMany({
        where: { ...activeJobs(), organizationId, publishedAt: { gt: deliveredThrough, lte: now } },
        select: { title: true, slug: true, location: true }, orderBy: { publishedAt: "desc" },
      });
      if (jobs.length) {
        await sendVacancyEmail(candidate.email, isLocale(locale) ? locale : "en", { jobs });
        sent++;
      }
      await prisma.candidateJobAlert.updateMany({ where: { ...key, leaseUntil: lease }, data: { deliveredThrough: now, leaseUntil: null } });
    } catch { failed++; }
  }
  return Response.json({ sent, failed, checked: due.length }, { status: failed ? 503 : 200 });
}
