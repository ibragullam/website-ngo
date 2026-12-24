-- CreateTable
CREATE TABLE "SupplyCategory" (
    "id" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "source" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "display" TEXT NOT NULL,
    "group" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "requirements" TEXT NOT NULL DEFAULT '',
    "eligibility" TEXT NOT NULL DEFAULT '',
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplyCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Supplier" (
    "id" TEXT NOT NULL,
    "org" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "profile" JSONB NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "token" TEXT,
    "expires" TIMESTAMP(3),
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Supplier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyCase" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "notice" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "workflow" TEXT NOT NULL,
    "stage" TEXT NOT NULL DEFAULT 'Received',
    "assigned" TEXT NOT NULL DEFAULT '',
    "criteria" TEXT NOT NULL DEFAULT '',
    "weight" INTEGER NOT NULL DEFAULT 100,
    "proposal" TEXT NOT NULL DEFAULT '',
    "proposer" TEXT NOT NULL DEFAULT '',
    "until" TIMESTAMP(3),
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplyCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyEvent" (
    "id" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "evaluation" JSONB,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplyEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyMessage" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "caseId" TEXT,
    "event" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "delivery" TEXT NOT NULL DEFAULT 'Held',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplyMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyDocument" (
    "id" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "expires" TIMESTAMP(3),
    "content" BYTEA NOT NULL,
    "created" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplyDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SupplyCategory_org_code_key" ON "SupplyCategory"("org", "code");

-- CreateIndex
CREATE UNIQUE INDEX "Supplier_token_key" ON "Supplier"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Supplier_org_email_key" ON "Supplier"("org", "email");

-- CreateIndex
CREATE UNIQUE INDEX "SupplyCase_supplierId_categoryId_notice_key" ON "SupplyCase"("supplierId", "categoryId", "notice");

-- CreateIndex
CREATE INDEX "SupplyEvent_caseId_created_idx" ON "SupplyEvent"("caseId", "created");

-- CreateIndex
CREATE UNIQUE INDEX "SupplyMessage_event_key" ON "SupplyMessage"("event");

-- CreateIndex
CREATE INDEX "SupplyMessage_supplierId_created_idx" ON "SupplyMessage"("supplierId", "created");

-- CreateIndex
CREATE INDEX "SupplyDocument_supplierId_idx" ON "SupplyDocument"("supplierId");

-- AddForeignKey
ALTER TABLE "SupplyCase" ADD CONSTRAINT "SupplyCase_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyCase" ADD CONSTRAINT "SupplyCase_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "SupplyCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyEvent" ADD CONSTRAINT "SupplyEvent_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "SupplyCase"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyMessage" ADD CONSTRAINT "SupplyMessage_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyMessage" ADD CONSTRAINT "SupplyMessage_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "SupplyCase"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyDocument" ADD CONSTRAINT "SupplyDocument_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
