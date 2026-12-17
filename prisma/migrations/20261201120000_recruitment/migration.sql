-- CreateEnum
CREATE TYPE "RecruitmentJobStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "RecruitmentEmploymentType" AS ENUM ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY', 'INTERNSHIP');

-- CreateEnum
CREATE TYPE "RecruitmentWorkplaceType" AS ENUM ('ON_SITE', 'HYBRID', 'REMOTE');

-- CreateEnum
CREATE TYPE "RecruitmentApplicationStatus" AS ENUM ('NEW', 'IN_REVIEW', 'SHORTLISTED', 'INTERVIEW', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN');

-- CreateTable
CREATE TABLE "RecruitmentJob" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "createdById" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "employmentType" "RecruitmentEmploymentType" NOT NULL,
    "workplaceType" "RecruitmentWorkplaceType" NOT NULL DEFAULT 'ON_SITE',
    "summary" VARCHAR(280) NOT NULL,
    "description" TEXT NOT NULL,
    "responsibilities" TEXT NOT NULL,
    "requirements" TEXT NOT NULL,
    "status" "RecruitmentJobStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "closingAt" DATE,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "RecruitmentJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecruitmentApplication" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "candidateName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "coverLetter" TEXT NOT NULL,
    "status" "RecruitmentApplicationStatus" NOT NULL DEFAULT 'NEW',
    "resumeObjectKey" TEXT NOT NULL,
    "resumeFileName" TEXT NOT NULL,
    "resumeSizeBytes" INTEGER NOT NULL,
    "consentAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RecruitmentApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecruitmentApplicationEvent" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "actorId" UUID,
    "fromStatus" "RecruitmentApplicationStatus",
    "toStatus" "RecruitmentApplicationStatus" NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecruitmentApplicationEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentJob_organizationId_slug_key" ON "RecruitmentJob"("organizationId", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentJob_id_organizationId_key" ON "RecruitmentJob"("id", "organizationId");

-- CreateIndex
CREATE INDEX "RecruitmentJob_organizationId_status_closingAt_deletedAt_idx" ON "RecruitmentJob"("organizationId", "status", "closingAt", "deletedAt");

-- CreateIndex
CREATE INDEX "RecruitmentJob_createdById_idx" ON "RecruitmentJob"("createdById");

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentApplication_resumeObjectKey_key" ON "RecruitmentApplication"("resumeObjectKey");

-- CreateIndex
CREATE UNIQUE INDEX "RecruitmentApplication_jobId_email_key" ON "RecruitmentApplication"("jobId", "email");

-- CreateIndex
CREATE INDEX "RecruitmentApplication_organizationId_status_submittedAt_idx" ON "RecruitmentApplication"("organizationId", "status", "submittedAt");

-- CreateIndex
CREATE INDEX "RecruitmentApplication_jobId_status_submittedAt_idx" ON "RecruitmentApplication"("jobId", "status", "submittedAt");

-- CreateIndex
CREATE INDEX "RecruitmentApplication_email_submittedAt_idx" ON "RecruitmentApplication"("email", "submittedAt");

-- CreateIndex
CREATE INDEX "RecruitmentApplicationEvent_applicationId_createdAt_idx" ON "RecruitmentApplicationEvent"("applicationId", "createdAt");

-- CreateIndex
CREATE INDEX "RecruitmentApplicationEvent_actorId_createdAt_idx" ON "RecruitmentApplicationEvent"("actorId", "createdAt");

-- AddForeignKey
ALTER TABLE "RecruitmentJob" ADD CONSTRAINT "RecruitmentJob_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentJob" ADD CONSTRAINT "RecruitmentJob_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentApplication" ADD CONSTRAINT "RecruitmentApplication_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentApplication" ADD CONSTRAINT "RecruitmentApplication_jobId_organizationId_fkey" FOREIGN KEY ("jobId", "organizationId") REFERENCES "RecruitmentJob"("id", "organizationId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentApplicationEvent" ADD CONSTRAINT "RecruitmentApplicationEvent_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "RecruitmentApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecruitmentApplicationEvent" ADD CONSTRAINT "RecruitmentApplicationEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
