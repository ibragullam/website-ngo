import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { screenRecruitmentApplication } from "@/features/recruitment/screening-service";

// SCREENING is durable. A crashed worker's timestamp lease expires automatically.
export async function POST(request: Request) {
  const secret = process.env.SCREENING_RECOVERY_SECRET;
  if (!secret || secret.length < 32) return new Response(null, { status: 503 });
  const expected = Buffer.from("Bearer " + secret);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  if (actual.length !== expected.length || !timingSafeEqual(expected, actual)) {
    return new Response(null, { status: 401 });
  }

  const stale = await prisma.recruitmentApplication.findMany({
    where: {
      status: "SCREENING", candidateId: { not: null },
      organization: { slug: process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan", deletedAt: null },
      updatedAt: { lt: new Date(Date.now() - 15 * 60_000) },
    },
    select: { id: true, updatedAt: true },
    orderBy: [{ updatedAt: "asc" }, { id: "asc" }],
    take: 5,
  });
  let claimed = 0;
  let failed = 0;
  for (const { id, updatedAt } of stale) {
    const lease = await prisma.recruitmentApplication.updateMany({
      where: { id, updatedAt, status: "SCREENING" },
      data: { updatedAt: new Date() },
    });
    if (!lease.count) continue;
    claimed++;
    try {
      await screenRecruitmentApplication(id);
    } catch {
      failed++;
    }
  }
  return Response.json({ claimed, failed }, { status: failed ? 503 : 200 });
}
