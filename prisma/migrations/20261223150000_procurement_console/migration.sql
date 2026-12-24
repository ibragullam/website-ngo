-- AlterTable
ALTER TABLE "Supplier" ADD COLUMN     "suspended" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "SupplyDocument" ADD COLUMN     "review" TEXT NOT NULL DEFAULT 'Pending';

-- CreateTable
CREATE TABLE "SupplyContract" (
    "id" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "currency" TEXT NOT NULL,
    "starts" TIMESTAMP(3) NOT NULL,
    "ends" TIMESTAMP(3) NOT NULL,
    "officer" TEXT NOT NULL,
    "reminderDays" INTEGER NOT NULL DEFAULT 30,
    "stage" TEXT NOT NULL DEFAULT 'Pending',
    "creator" TEXT NOT NULL,
    "approver" TEXT,
    "document" BYTEA,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplyContract_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SupplyContract_caseId_key" ON "SupplyContract"("caseId");

-- CreateIndex
CREATE INDEX "SupplyContract_org_stage_ends_idx" ON "SupplyContract"("org", "stage", "ends");

-- CreateIndex
CREATE UNIQUE INDEX "SupplyContract_org_reference_key" ON "SupplyContract"("org", "reference");

-- AddForeignKey
ALTER TABLE "SupplyContract" ADD CONSTRAINT "SupplyContract_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "SupplyCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
