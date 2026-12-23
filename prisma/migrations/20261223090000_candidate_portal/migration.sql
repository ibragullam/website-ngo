BEGIN;
-- AlterTable
ALTER TABLE "Candidate" ADD COLUMN     "notifyEmail" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "profile" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN     "resetExpires" TIMESTAMP(3),
ADD COLUMN     "resetHash" TEXT,
ADD COLUMN     "sessionVersion" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "RecruitmentApplication" ADD COLUMN     "publicStage" TEXT NOT NULL DEFAULT 'Received';

-- CreateTable
CREATE TABLE "CandidateFile" (
    "id" UUID NOT NULL,
    "candidateId" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "objectKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CandidateFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CandidateInterview" (
    "applicationId" UUID NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "duration" INTEGER NOT NULL,
    "format" TEXT NOT NULL,
    "venue" TEXT NOT NULL,
    "instructions" TEXT NOT NULL,
    "response" TEXT NOT NULL DEFAULT 'Pending',
    "revision" INTEGER NOT NULL DEFAULT 1,
    "allowReschedule" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CandidateInterview_pkey" PRIMARY KEY ("applicationId")
);

-- CreateTable
CREATE TABLE "PortalTemplate" (
    "organizationId" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "email" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortalTemplate_pkey" PRIMARY KEY ("organizationId","kind")
);

-- CreateTable
CREATE TABLE "CandidateMessage" (
    "id" UUID NOT NULL,
    "applicationId" UUID NOT NULL,
    "eventKey" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "actorId" UUID,
    "attachmentKey" TEXT,
    "visibleAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "cancelled" BOOLEAN NOT NULL DEFAULT false,
    "delivery" TEXT NOT NULL DEFAULT 'Disabled',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttempt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CandidateMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliveryAttempt" (
    "id" UUID NOT NULL,
    "messageId" UUID NOT NULL,
    "outcome" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeliveryAttempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CandidateFileToRecruitmentApplication" (
    "A" UUID NOT NULL,
    "B" UUID NOT NULL,

    CONSTRAINT "_CandidateFileToRecruitmentApplication_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "CandidateFile_objectKey_key" ON "CandidateFile"("objectKey");

-- CreateIndex
CREATE INDEX "CandidateFile_candidateId_createdAt_idx" ON "CandidateFile"("candidateId", "createdAt");

-- CreateIndex
CREATE INDEX "CandidateMessage_applicationId_visibleAt_idx" ON "CandidateMessage"("applicationId", "visibleAt");

-- CreateIndex
CREATE INDEX "CandidateMessage_delivery_nextAttempt_idx" ON "CandidateMessage"("delivery", "nextAttempt");

-- CreateIndex
CREATE UNIQUE INDEX "CandidateMessage_applicationId_eventKey_key" ON "CandidateMessage"("applicationId", "eventKey");

-- CreateIndex
CREATE INDEX "DeliveryAttempt_messageId_createdAt_idx" ON "DeliveryAttempt"("messageId", "createdAt");

-- CreateIndex
CREATE INDEX "_CandidateFileToRecruitmentApplication_B_index" ON "_CandidateFileToRecruitmentApplication"("B");

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_resetHash_key" ON "Candidate"("resetHash");

-- AddForeignKey
ALTER TABLE "CandidateFile" ADD CONSTRAINT "CandidateFile_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateInterview" ADD CONSTRAINT "CandidateInterview_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "RecruitmentApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateMessage" ADD CONSTRAINT "CandidateMessage_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "RecruitmentApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryAttempt" ADD CONSTRAINT "DeliveryAttempt_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "CandidateMessage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CandidateFileToRecruitmentApplication" ADD CONSTRAINT "_CandidateFileToRecruitmentApplication_A_fkey" FOREIGN KEY ("A") REFERENCES "CandidateFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CandidateFileToRecruitmentApplication" ADD CONSTRAINT "_CandidateFileToRecruitmentApplication_B_fkey" FOREIGN KEY ("B") REFERENCES "RecruitmentApplication"("id") ON DELETE CASCADE ON UPDATE CASCADE;

UPDATE "RecruitmentApplication" SET "publicStage"=CASE
 WHEN status='WITHDRAWN' THEN 'Withdrawn'
 WHEN status='IN_REVIEW' THEN 'Under review'
 WHEN status='HIRED' THEN 'Selected'
 WHEN status='REJECTED' THEN 'Not shortlisted'
 WHEN status='INTERVIEW_REJECTED' THEN 'Unsuccessful after interview'
 WHEN status='SHORTLISTED' AND EXISTS (SELECT 1 FROM "RecruitmentApplicationEvent" e WHERE e."applicationId"="RecruitmentApplication".id AND e."actorId" IS NOT NULL AND e."toStatus"='SHORTLISTED') THEN 'Shortlisted'
 ELSE 'Received' END;
COMMIT;
