import { logFailure } from "@/lib/operational-log";
import { createHmac } from "node:crypto";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const CLEANUP_INTERVAL_MS = 60 * 60 * 1000;
const RETENTION_MS = 24 * 60 * 60 * 1000;
let lastCleanupAt = 0;

function hashedSubject(bucket: string, subject: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET must be set to use recruitment rate limits.");

  return createHmac("sha256", secret)
    .update(`${bucket}\0${subject}`)
    .digest("hex");
}

async function cleanExpiredBuckets(now: Date) {
  if (now.getTime() - lastCleanupAt < CLEANUP_INTERVAL_MS) return;
  lastCleanupAt = now.getTime();

  try {
    await prisma.recruitmentRateLimit.deleteMany({
      where: { windowStartedAt: { lt: new Date(now.getTime() - RETENTION_MS) } },
    });
  } catch (error) {
    logFailure("Could not clean expired recruitment rate limits.", error);
  }
}

export async function allowRecruitmentAttempt(
  bucket:
    | "staff-login"
    | "traffic"
    | "contact-source"
    | "contact-email"
    | "job-alert"
    | "portal-upload"
    | "portal-recovery"
    | "supplier-login" | "supplier-account" | "candidate-login"
    | "candidate-register"
    | "application"
    | "candidate-application",
  subject: string,
  limit: number,
  windowMs: number
) {
  if (!Number.isInteger(limit) || limit < 1 || !Number.isFinite(windowMs) || windowMs < 1) {
    throw new Error("Recruitment rate-limit settings must be positive values.");
  }

  const now = new Date();
  await cleanExpiredBuckets(now);

  const keyHash = hashedSubject(bucket, subject);
  const expiredBefore = new Date(now.getTime() - windowMs);
  const rows = await prisma.$queryRaw<Array<{ attempts: number }>>(Prisma.sql`
    INSERT INTO "RecruitmentRateLimit"
      ("bucket", "keyHash", "windowStartedAt", "attempts", "updatedAt")
    VALUES (${bucket}, ${keyHash}, ${now}, 1, ${now})
    ON CONFLICT ("bucket", "keyHash") DO UPDATE SET
      "attempts" = CASE
        WHEN "RecruitmentRateLimit"."windowStartedAt" <= ${expiredBefore} THEN 1
        WHEN "RecruitmentRateLimit"."attempts" <= ${limit} THEN "RecruitmentRateLimit"."attempts" + 1
        ELSE ${limit + 1}
      END,
      "windowStartedAt" = CASE
        WHEN "RecruitmentRateLimit"."windowStartedAt" <= ${expiredBefore} THEN ${now}
        ELSE "RecruitmentRateLimit"."windowStartedAt"
      END,
      "updatedAt" = CASE
        WHEN "RecruitmentRateLimit"."windowStartedAt" <= ${expiredBefore}
          OR "RecruitmentRateLimit"."attempts" <= ${limit}
        THEN ${now}
        ELSE "RecruitmentRateLimit"."updatedAt"
      END
    RETURNING "attempts"
  `);

  const attempts = rows[0]?.attempts;
  if (attempts === undefined) throw new Error("Recruitment rate limit could not be recorded.");
  return attempts <= limit;
}

export async function resetRecruitmentAttempts(
  bucket: "staff-login" | "candidate-login" | "application",
  subject: string
) {
  await prisma.recruitmentRateLimit.delete({
    where: { bucket_keyHash: { bucket, keyHash: hashedSubject(bucket, subject) } },
  });
}
