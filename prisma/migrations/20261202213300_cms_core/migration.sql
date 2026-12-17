-- CreateEnum
CREATE TYPE "CmsContentStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "username" TEXT;

-- CreateTable
CREATE TABLE "CmsPost" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "featuredMediaId" UUID,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "excerpt" TEXT,
    "content" TEXT NOT NULL,
    "status" "CmsContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "CmsPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsPage" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "authorId" UUID NOT NULL,
    "featuredMediaId" UUID,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'en',
    "content" TEXT NOT NULL,
    "status" "CmsContentStatus" NOT NULL DEFAULT 'DRAFT',
    "publishedAt" TIMESTAMP(3),
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "CmsPage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsCategory" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "CmsCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsTag" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "CmsTag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsPostCategory" (
    "postId" UUID NOT NULL,
    "categoryId" UUID NOT NULL,

    CONSTRAINT "CmsPostCategory_pkey" PRIMARY KEY ("postId","categoryId")
);

-- CreateTable
CREATE TABLE "CmsPostTag" (
    "postId" UUID NOT NULL,
    "tagId" UUID NOT NULL,

    CONSTRAINT "CmsPostTag_pkey" PRIMARY KEY ("postId","tagId")
);

-- CreateTable
CREATE TABLE "CmsMedia" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "uploaderId" UUID NOT NULL,
    "storageKey" TEXT NOT NULL,
    "originalName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "altText" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "CmsMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CmsSetting" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CmsSetting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CmsPost_organizationId_status_publishedAt_idx" ON "CmsPost"("organizationId", "status", "publishedAt");

-- CreateIndex
CREATE INDEX "CmsPost_authorId_createdAt_idx" ON "CmsPost"("authorId", "createdAt");

-- CreateIndex
CREATE INDEX "CmsPost_featuredMediaId_idx" ON "CmsPost"("featuredMediaId");

-- CreateIndex
CREATE UNIQUE INDEX "CmsPost_organizationId_locale_slug_key" ON "CmsPost"("organizationId", "locale", "slug");

-- CreateIndex
CREATE INDEX "CmsPage_organizationId_status_publishedAt_idx" ON "CmsPage"("organizationId", "status", "publishedAt");

-- CreateIndex
CREATE INDEX "CmsPage_authorId_createdAt_idx" ON "CmsPage"("authorId", "createdAt");

-- CreateIndex
CREATE INDEX "CmsPage_featuredMediaId_idx" ON "CmsPage"("featuredMediaId");

-- CreateIndex
CREATE UNIQUE INDEX "CmsPage_organizationId_locale_slug_key" ON "CmsPage"("organizationId", "locale", "slug");

-- CreateIndex
CREATE INDEX "CmsCategory_organizationId_deletedAt_idx" ON "CmsCategory"("organizationId", "deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CmsCategory_organizationId_slug_key" ON "CmsCategory"("organizationId", "slug");

-- CreateIndex
CREATE INDEX "CmsTag_organizationId_deletedAt_idx" ON "CmsTag"("organizationId", "deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CmsTag_organizationId_slug_key" ON "CmsTag"("organizationId", "slug");

-- CreateIndex
CREATE INDEX "CmsPostCategory_categoryId_idx" ON "CmsPostCategory"("categoryId");

-- CreateIndex
CREATE INDEX "CmsPostTag_tagId_idx" ON "CmsPostTag"("tagId");

-- CreateIndex
CREATE INDEX "CmsMedia_organizationId_deletedAt_createdAt_idx" ON "CmsMedia"("organizationId", "deletedAt", "createdAt");

-- CreateIndex
CREATE INDEX "CmsMedia_uploaderId_createdAt_idx" ON "CmsMedia"("uploaderId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "CmsMedia_organizationId_storageKey_key" ON "CmsMedia"("organizationId", "storageKey");

-- CreateIndex
CREATE INDEX "CmsSetting_organizationId_updatedAt_idx" ON "CmsSetting"("organizationId", "updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "CmsSetting_organizationId_key_key" ON "CmsSetting"("organizationId", "key");

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- AddForeignKey
ALTER TABLE "CmsPost" ADD CONSTRAINT "CmsPost_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsPost" ADD CONSTRAINT "CmsPost_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsPost" ADD CONSTRAINT "CmsPost_featuredMediaId_fkey" FOREIGN KEY ("featuredMediaId") REFERENCES "CmsMedia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsPage" ADD CONSTRAINT "CmsPage_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsPage" ADD CONSTRAINT "CmsPage_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsPage" ADD CONSTRAINT "CmsPage_featuredMediaId_fkey" FOREIGN KEY ("featuredMediaId") REFERENCES "CmsMedia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsCategory" ADD CONSTRAINT "CmsCategory_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsTag" ADD CONSTRAINT "CmsTag_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsPostCategory" ADD CONSTRAINT "CmsPostCategory_postId_fkey" FOREIGN KEY ("postId") REFERENCES "CmsPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsPostCategory" ADD CONSTRAINT "CmsPostCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "CmsCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsPostTag" ADD CONSTRAINT "CmsPostTag_postId_fkey" FOREIGN KEY ("postId") REFERENCES "CmsPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsPostTag" ADD CONSTRAINT "CmsPostTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "CmsTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsMedia" ADD CONSTRAINT "CmsMedia_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsMedia" ADD CONSTRAINT "CmsMedia_uploaderId_fkey" FOREIGN KEY ("uploaderId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CmsSetting" ADD CONSTRAINT "CmsSetting_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;
