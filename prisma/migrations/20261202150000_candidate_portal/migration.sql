-- CreateEnum
CREATE TYPE "RecruitmentAiRecommendation" AS ENUM ('SHORTLIST', 'REVIEW', 'REJECT');

-- AlterEnum
ALTER TYPE "RecruitmentApplicationStatus" ADD VALUE 'APPLIED';
ALTER TYPE "RecruitmentApplicationStatus" ADD VALUE 'SCREENING';
ALTER TYPE "RecruitmentApplicationStatus" ADD VALUE 'INTERVIEW_APPROVED';
ALTER TYPE "RecruitmentApplicationStatus" ADD VALUE 'INTERVIEW_REJECTED';

-- AlterTable
ALTER TABLE "RecruitmentApplication"
ADD COLUMN "aiGaps" JSONB,
ADD COLUMN "aiRecommendation" "RecruitmentAiRecommendation",
ADD COLUMN "aiScore" INTEGER,
ADD COLUMN "aiScreenedAt" TIMESTAMP(3),
ADD COLUMN "aiStrengths" JSONB,
ADD COLUMN "aiSummary" TEXT,
ADD COLUMN "answers" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN "candidateId" UUID,
ADD COLUMN "hrActionAt" TIMESTAMP(3),
ADD COLUMN "hrNotes" TEXT,
ADD COLUMN "hrTokenHash" TEXT;

-- CreateTable
CREATE TABLE "Candidate" (
    "id" UUID NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_email_key" ON "Candidate"("email");

-- CreateIndex
CREATE INDEX "Candidate_createdAt_idx" ON "Candidate"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentApplication_hrTokenHash_key" ON "RecruitmentApplication"("hrTokenHash");

-- CreateIndex
CREATE INDEX "RecruitmentApplication_candidateId_submittedAt_idx" ON "RecruitmentApplication"("candidateId", "submittedAt");

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentApplication_jobId_candidateId_key" ON "RecruitmentApplication"("jobId", "candidateId");

-- AddForeignKey
ALTER TABLE "RecruitmentApplication"
ADD CONSTRAINT "RecruitmentApplication_candidateId_fkey"
FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
