-- CreateTable
CREATE TABLE "CandidateJobItem" (
    "candidateId" UUID NOT NULL,
    "jobId" UUID NOT NULL,
    "saved" BOOLEAN NOT NULL DEFAULT false,
    "draft" JSONB,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CandidateJobItem_pkey" PRIMARY KEY ("candidateId","jobId")
);

-- CreateTable
CREATE TABLE "CandidateJobAlert" (
    "candidateId" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "locale" VARCHAR(2) NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "since" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveredThrough" TIMESTAMP(3) NOT NULL,
    "leaseUntil" TIMESTAMP(3),

    CONSTRAINT "CandidateJobAlert_pkey" PRIMARY KEY ("candidateId","organizationId")
);

-- CreateIndex
CREATE INDEX "CandidateJobItem_jobId_idx" ON "CandidateJobItem"("jobId");

-- CreateIndex
CREATE INDEX "CandidateJobAlert_organizationId_enabled_deliveredThrough_idx" ON "CandidateJobAlert"("organizationId", "enabled", "deliveredThrough");

-- AddForeignKey
ALTER TABLE "CandidateJobItem" ADD CONSTRAINT "CandidateJobItem_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateJobItem" ADD CONSTRAINT "CandidateJobItem_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "RecruitmentJob"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateJobAlert" ADD CONSTRAINT "CandidateJobAlert_candidateId_fkey" FOREIGN KEY ("candidateId") REFERENCES "Candidate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CandidateJobAlert" ADD CONSTRAINT "CandidateJobAlert_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
