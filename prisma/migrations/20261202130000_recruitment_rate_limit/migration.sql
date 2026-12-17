CREATE TABLE "RecruitmentRateLimit" (
    "bucket" VARCHAR(32) NOT NULL,
    "keyHash" CHAR(64) NOT NULL,
    "windowStartedAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecruitmentRateLimit_pkey" PRIMARY KEY ("bucket", "keyHash")
);

CREATE INDEX "RecruitmentRateLimit_windowStartedAt_idx"
    ON "RecruitmentRateLimit"("windowStartedAt");
