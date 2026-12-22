"use server";
import { readSource } from "../news/data";
import { sourceSchema, sourceDate, hashtags, sourceKey, featureKey, instagramUrl } from "../news/model";
import {logFailure} from "@/lib/operational-log";
import { parseMinute } from "@/lib/publishing-time";
import {checkpoint,validBlocks} from "./history";

import { CmsContentStatus, Prisma } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {protectSlug} from "@/lib/slug-history";
import {validSlug,validPageSlug,pagePath} from "@/lib/navigation";
import { locales } from "@/lib/locales";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";
import type { CmsActionState } from "./action-state";
import {
  isUniqueConstraintError,
  slugify,
  uniqueTagNames,
  writeCmsAudit,
} from "./shared";

const localeSchema = z.enum(locales);
const statusSchema = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

const postSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(160),
  slug: z.string().trim().max(180).optional(),
  locale: localeSchema,
  excerpt: z.string().trim().max(300).optional(),
  content: z.string().trim().min(1).max(50_000),
  status: statusSchema,
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(300).optional(),
  featuredMediaId: z.union([z.string().uuid(), z.literal("")]).optional(),
});
const pageSchema = postSchema.omit({ excerpt: true });

function formString(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

function getSlug(value: string | undefined, title: string) {
  return slugify(value?.trim() || title);
}

function contentResult(error: string) {
  return { error } satisfies CmsActionState;
}

function validateContentCommon(input: {
  slug?: string;
  title: string;
}): { error: string } | { slug: string } {
  const slug = getSlug(input.slug, input.title);
  if (!slug) return { error: "Enter a title or a valid URL slug." };
  return { slug };
}

async function validateFeaturedMedia(
  mediaId: string | undefined,
  organizationId: string
) {
  if (!mediaId) return true;
  const count = await prisma.cmsMedia.count({
    where: { id: mediaId, organizationId, deletedAt: null },
  });
  return count === 1;
}

async function syncPostRelations(
  transaction: Prisma.TransactionClient,
  postId: string,
  organizationId: string,
  categoryIds: string[],
  tagInput: string
) {
  const uniqueCategoryIds = [...new Set(categoryIds)];
  const categoriesCount = await transaction.cmsCategory.count({
    where: {
      id: { in: uniqueCategoryIds },
      organizationId,
      deletedAt: null,
    },
  });
  if (categoriesCount !== uniqueCategoryIds.length) {
    throw new Error("Select valid categories from this organization.");
  }

  const tags = uniqueTagNames(tagInput);
  const tagRecords = await Promise.all(
    tags.map(({ name, slug }) =>
      transaction.cmsTag.upsert({
        where: { organizationId_slug: { organizationId, slug } },
        update: { name, deletedAt: null },
        create: { organizationId, name, slug },
        select: { id: true },
      })
    )
  );
  await transaction.cmsPostCategory.deleteMany({ where: { postId } });
  if (uniqueCategoryIds.length) {
    await transaction.cmsPostCategory.createMany({
      data: uniqueCategoryIds.map((categoryId) => ({ postId, categoryId })),
      skipDuplicates: true,
    });
  }
  await transaction.cmsPostTag.deleteMany({ where: { postId } });
  if (tagRecords.length) {
    await transaction.cmsPostTag.createMany({
      data: tagRecords.map(({ id }) => ({ postId, tagId: id })),
      skipDuplicates: true,
    });
  }
}

export async function saveCmsPost(
  _previous: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const principal = await requireCmsPermission("cms:manage");
  const parsed = postSchema.safeParse({
    id: formString(formData, "id") || undefined,
    title: formString(formData, "title"),
    slug: formString(formData, "slug") || undefined,
    locale: formString(formData, "locale"),
    excerpt: formString(formData, "excerpt") || undefined,
    content: formString(formData, "content"),
    status: formString(formData,"status")==="REVIEW"?"DRAFT":formString(formData,"status"),
    seoTitle: formString(formData, "seoTitle") || undefined,
    seoDescription: formString(formData, "seoDescription") || undefined,
    featuredMediaId: formString(formData, "featuredMediaId"),
  });
  if (!parsed.success) {
    return contentResult("Check the post fields and try again.");
  }
  const importing = formData.has("importInstagram");
  const original = importing ? sourceSchema.safeParse({
    url:formString(formData,"instagramUrl").trim(),
    caption:formString(formData,"content").replace(/\r\n/g,"\n"),
    date:formString(formData,"instagramDate"),
    mediaId:parsed.data.featuredMediaId,
  }).data : undefined;
  if(importing && (!original || !parsed.data.excerpt || !formData.has("verified") || parsed.data.id))
    return contentResult("Check the Instagram post or reel URL, caption, date, excerpt, approved image and verification box.");
  if(original && sourceDate(original)>new Date())return contentResult("The original date cannot be in the future.");
  const schedule=formString(formData,"publishAt");
  const date=parseMinute(schedule,"UTC");
  if(schedule&&!date)return contentResult("Invalid UTC date.");
  if(!await validBlocks(parsed.data.content,principal.organizationId))return contentResult("Check visible blocks, media and HTTPS or localized destinations.");
  const normalized = validateContentCommon(parsed.data);
  if ("error" in normalized) return contentResult(normalized.error);
  const featuredMediaId = parsed.data.featuredMediaId || null;
  if (!(await validateFeaturedMedia(featuredMediaId ?? undefined, principal.organizationId))) {
    return contentResult("Choose an image from this CMS media library.");
  }
  if(!validSlug(normalized.slug))return contentResult("Choose a valid, non-reserved slug.");
  const categoryIds = formData
    .getAll("categoryIds")
    .filter((value): value is string => typeof value === "string");
  const postId = parsed.data.id;
  if(postId&&parsed.data.status==="PUBLISHED"&&await prisma.cmsSetting.findFirst({where:{organizationId:principal.organizationId,key:"review:post:"+postId}}))return contentResult("Use the review panel to approve this submission or return it to draft.");
  const version = formString(formData,"version");
  let saved: {id:string;updatedAt:Date};

  try {
    saved = await prisma.$transaction(async (transaction) => {
      const current = postId
        ? await transaction.cmsPost.findFirst({
            where: {
              id: postId,
              organizationId: principal.organizationId,
              deletedAt: null,
            },
            
          })
        : null;
      if (current && version !== current.updatedAt.toISOString()) throw new Error("Concurrent edit");
      if (postId && !current) throw new Error("Post not found.");

      const source = original ?? (postId ? await readSource(transaction,principal.organizationId,postId) : undefined);
      if(source && (!featuredMediaId || !parsed.data.excerpt)) throw new Error("Missing source fields");
      const data = {
        title: parsed.data.title,
        slug: parsed.data.slug ? normalized.slug : current?.slug??normalized.slug,
        locale: parsed.data.locale,
        excerpt: parsed.data.excerpt || null,
        content: parsed.data.content,
        status: parsed.data.status as CmsContentStatus,
        publishedAt: source ? sourceDate(source) :
          parsed.data.status === "PUBLISHED"
            ? date ?? (current?.publishedAt && current.publishedAt<new Date()?current.publishedAt:new Date())
            : formString(formData,"status")==="REVIEW" ? date : null,
        seoTitle: parsed.data.seoTitle || null,
        seoDescription: parsed.data.seoDescription || null,
        featuredMediaId,
      };
      await protectSlug(transaction,principal.organizationId,"post",data.locale,data.slug,current);
      const post = current
        ? await transaction.cmsPost.update({
            where: { id: current.id, updatedAt: current.updatedAt, deletedAt:null },
            data,
            select: { id: true, updatedAt:true },
          })
        : await transaction.cmsPost.create({
            data: {
              ...data,
              organizationId: principal.organizationId,
              authorId: principal.userId,
            },
            select: { id: true, updatedAt:true },
          });
      const organizationId = principal.organizationId;
      if(original) {
        const shortcode = instagramUrl.exec(original.url)![1];
        await transaction.cmsSetting.createMany({data:[
          {organizationId,key:sourceKey(post.id),value:original},
          {organizationId,key:"news:instagram:"+shortcode,value:post.id},
        ]});
      }
      const key = featureKey(post.id);
      if(formData.has("featured")) {
        await transaction.cmsSetting.upsert({where:{organizationId_key:{organizationId,key}},
          create:{organizationId,key,value:true},update:{value:true}});
      } else {
        await transaction.cmsSetting.deleteMany({where:{organizationId,key}});
      }
      await syncPostRelations(
        transaction,
        post.id,
        principal.organizationId,
        categoryIds,
        [formString(formData, "tags"), ...hashtags(source?.caption ?? "")].join(",")
      );
      await writeCmsAudit(
        transaction,
        principal,
        current ? "updated" : "created",
        "post",
        post.id
      );
      await checkpoint(transaction,principal,"post",post.id,current,formString(formData,"status")==="REVIEW");
      return post;
    });
  } catch (error) {
    if(error instanceof Error && error.message==="Missing source fields") return contentResult("Keep an excerpt and an approved image for this Instagram story.");
    if(original && isUniqueConstraintError(error))return contentResult("This Instagram post or URL slug already exists. Check the posts and archive before importing.");
    if (isUniqueConstraintError(error)||error instanceof Error&&error.message==="Reserved former URL") {
      return contentResult("That slug is already in use for this language.");
    }
    if (error instanceof Error && error.message === "Post not found.") {
      return contentResult(error.message);
    }
    if (
      error instanceof Error &&
      error.message === "Select valid categories from this organization."
    ) {
      return contentResult(error.message);
    }
    if ((error instanceof Error && error.message==="Concurrent edit") ||
        (error instanceof Prisma.PrismaClientKnownRequestError && error.code==="P2025")) {
      return contentResult("This post changed after you opened it. Your edits are still here. Copy them before reloading, or open the latest version in another tab to compare.");
    }
    logFailure("cms.post.save_failed",error);
    return contentResult("We could not confirm the save. Your edits are still here. Check the latest version before trying again.");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/cms");
  revalidatePath("/admin/cms/posts");
  revalidatePath("/[lang]", "page");
  revalidatePath("/[lang]/media/news/[slug]", "page");
  revalidatePath(`/${parsed.data.locale}/media/news`);
  if (!postId) redirect(`/admin/cms/posts/${saved.id}`);
  return { error: null, success: "Post saved.", version:saved.updatedAt.toISOString() };
}

export async function deleteCmsPost(formData: FormData) {
  const principal = await requireCmsPermission("cms:manage");
  const id = formString(formData, "id");
  if (!z.string().uuid().safeParse(id).success) return;
  const post = await prisma.cmsPost.findFirst({
    where: { id, organizationId: principal.organizationId, deletedAt: null },
    select: { id: true, locale: true },
  });
  if (!post) return;
  await prisma.$transaction(async (transaction) => {
    await transaction.cmsPost.update({where:{id:post.id,organizationId:principal.organizationId},data:{deletedAt:new Date()}});
    await transaction.cmsSetting.deleteMany({where:{organizationId:principal.organizationId,key:"review:post:"+post.id}});
    await writeCmsAudit(transaction, principal, "deleted", "post", post.id);
  });
  revalidatePath("/admin");
  revalidatePath("/admin/cms");
  revalidatePath("/admin/cms/posts");
  revalidatePath("/[lang]", "page");
  revalidatePath("/[lang]/media/news/[slug]", "page");
  revalidatePath(`/${post.locale}/media/news`);
}

export async function saveCmsPage(
  _previous: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const principal = await requireCmsPermission("cms:manage");
  const parsed = pageSchema.safeParse({
    id: formString(formData, "id") || undefined,
    title: formString(formData, "title"),
    slug: formString(formData, "slug") || undefined,
    locale: formString(formData, "locale"),
    content: formString(formData, "content"),
    status: formString(formData,"status")==="REVIEW"?"DRAFT":formString(formData,"status"),
    seoTitle: formString(formData, "seoTitle") || undefined,
    seoDescription: formString(formData, "seoDescription") || undefined,
    featuredMediaId: formString(formData, "featuredMediaId"),
  });
  if (!parsed.success) return contentResult("Check the page fields and try again.");
  const schedule=formString(formData,"publishAt");
  const date=parseMinute(schedule,"UTC");
  if(schedule&&!date)return contentResult("Invalid UTC date.");
  if(!await validBlocks(parsed.data.content,principal.organizationId))return contentResult("Check visible blocks, media and HTTPS or localized destinations.");
  const normalized = validateContentCommon(parsed.data);
  if ("error" in normalized) return contentResult(normalized.error);
  if (!validPageSlug(normalized.slug)) {
    return contentResult("That slug is reserved for an existing website page.");
  }

  const featuredMediaId = parsed.data.featuredMediaId || null;
  if (!(await validateFeaturedMedia(featuredMediaId ?? undefined, principal.organizationId))) {
    return contentResult("Choose an image from this CMS media library.");
  }
  if(/^(tender|consultancy)-/.test(normalized.slug) && (!parsed.data.id || !await prisma.cmsPage.findFirst({where:{id:parsed.data.id,organizationId:principal.organizationId,slug:normalized.slug,deletedAt:null},select:{id:true}})))return contentResult("Create this notice in Procurement management.");
  if(parsed.data.slug?.endsWith("-"))return contentResult("Complete the collection slug after the hyphen.");
  const pageId = parsed.data.id;
  if(pageId&&parsed.data.status==="PUBLISHED"&&await prisma.cmsSetting.findFirst({where:{organizationId:principal.organizationId,key:"review:page:"+pageId}}))return contentResult("Use the review panel to approve this submission or return it to draft.");
  const version = formString(formData,"version");
  let saved: {id:string;updatedAt:Date};

  try {
    saved = await prisma.$transaction(async (transaction) => {
      const current = pageId
        ? await transaction.cmsPage.findFirst({
            where: {
              id: pageId,
              organizationId: principal.organizationId,
              deletedAt: null,
            },
            
          })
        : null;
      if (current && version !== current.updatedAt.toISOString()) throw new Error("Concurrent edit");
      if (pageId && !current) throw new Error("Page not found.");

      const data = {
        title: parsed.data.title,
        slug: parsed.data.slug ? normalized.slug : current?.slug??normalized.slug,
        locale: parsed.data.locale,
        content: parsed.data.content,
        status: parsed.data.status as CmsContentStatus,
        publishedAt:
          parsed.data.status === "PUBLISHED"
            ? date ?? (current?.publishedAt && current.publishedAt<new Date()?current.publishedAt:new Date())
            : formString(formData,"status")==="REVIEW" ? date : null,
        seoTitle: parsed.data.seoTitle || null,
        seoDescription: parsed.data.seoDescription || null,
        featuredMediaId,
      };
      await protectSlug(transaction,principal.organizationId,"page",data.locale,data.slug,current);
      const page = current
        ? await transaction.cmsPage.update({
            where: { id: current.id, updatedAt: current.updatedAt, deletedAt:null },
            data,
            select: { id: true, updatedAt:true },
          })
        : await transaction.cmsPage.create({
            data: {
              ...data,
              organizationId: principal.organizationId,
              authorId: principal.userId,
            },
            select: { id: true, updatedAt:true },
          });
      await writeCmsAudit(
        transaction,
        principal,
        current ? "updated" : "created",
        "page",
        page.id
      );
      await checkpoint(transaction,principal,"page",page.id,current,formString(formData,"status")==="REVIEW");
      return page;
    });
  } catch (error) {
    if (isUniqueConstraintError(error)||error instanceof Error&&error.message==="Reserved former URL") {
      return contentResult("That slug is already in use for this language.");
    }
    if (error instanceof Error && error.message === "Page not found.") {
      return contentResult(error.message);
    }
    if ((error instanceof Error && error.message==="Concurrent edit") ||
        (error instanceof Prisma.PrismaClientKnownRequestError && error.code==="P2025")) {
      return contentResult("This page changed after you opened it. Your edits are still here. Copy them before reloading, or open the latest version in another tab to compare.");
    }
    logFailure("cms.page.save_failed",error);
    return contentResult("We could not confirm the save. Your edits are still here. Check the latest version before trying again.");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/cms");
  revalidatePath("/admin/cms/pages");
  revalidatePath(`/${parsed.data.locale}/${pagePath(normalized.slug)}`);
  if (!pageId) redirect(`/admin/cms/pages/${saved.id}`);
  return { error: null, success: "Page saved.", version:saved.updatedAt.toISOString() };
}

export async function deleteCmsPage(formData: FormData) {
  const principal = await requireCmsPermission("cms:manage");
  const id = formString(formData, "id");
  if (!z.string().uuid().safeParse(id).success) return;
  const page = await prisma.cmsPage.findFirst({
    where: { id, organizationId: principal.organizationId, deletedAt: null },
    select: { id: true, locale: true, slug: true },
  });
  if (!page) return;
  await prisma.$transaction(async (transaction) => {
    await transaction.cmsPage.update({where:{id:page.id,organizationId:principal.organizationId},data:{deletedAt:new Date()}});
    await transaction.cmsSetting.deleteMany({where:{organizationId:principal.organizationId,key:"review:page:"+page.id}});
    await writeCmsAudit(transaction, principal, "deleted", "page", page.id);
  });
  revalidatePath("/admin");
  revalidatePath("/admin/cms");
  revalidatePath("/admin/cms/pages");
  revalidatePath(`/${page.locale}/${pagePath(page.slug)}`);
}

export async function saveCmsCategory(
  _previous: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const principal = await requireCmsPermission("cms:manage");
  const parsed = z.object({
    id: z.string().uuid().optional(),
    name: z.string().trim().min(2).max(80),
    slug: z.string().trim().max(100).optional(),
    description: z.string().trim().max(300).optional(),
  }).safeParse({
    id: formString(formData, "id") || undefined,
    name: formString(formData, "name"),
    slug: formString(formData, "slug") || undefined,
    description: formString(formData, "description") || undefined,
  });
  if (!parsed.success) return contentResult("Enter a category name and valid slug.");
  const slug = slugify(parsed.data.slug || parsed.data.name);
  if (!slug) return contentResult("Enter a valid category slug.");
  try {
    await prisma.$transaction(async (transaction) => {
      const current = parsed.data.id
        ? await transaction.cmsCategory.findFirst({
            where: {
              id: parsed.data.id,
              organizationId: principal.organizationId,
              deletedAt: null,
            },
            select: { id: true },
          })
        : null;
      if (parsed.data.id && !current) throw new Error("Category not found.");
      const result = current
        ? await transaction.cmsCategory.update({
            where: { id: current.id },
            data: {
              name: parsed.data.name,
              slug,
              description: parsed.data.description || null,
            },
            select: { id: true },
          })
        : await transaction.cmsCategory.create({
            data: {
              organizationId: principal.organizationId,
              name: parsed.data.name,
              slug,
              description: parsed.data.description || null,
            },
            select: { id: true },
          });
      await writeCmsAudit(
        transaction,
        principal,
        current ? "updated" : "created",
        "category",
        result.id
      );
      return result;
    });
    revalidatePath("/admin/cms/categories");
    revalidatePath("/admin/cms/posts");
    return {
      error: null,
      success: parsed.data.id ? "Category updated." : "Category created.",
    };
  } catch (error) {
    if (isUniqueConstraintError(error)||error instanceof Error&&error.message==="Reserved former URL") return contentResult("That category slug is in use.");
    if (error instanceof Error && error.message === "Category not found.") {
      return contentResult(error.message);
    }
    throw error;
  }
}

export async function deleteCmsCategory(formData: FormData) {
  const principal = await requireCmsPermission("cms:manage");
  const id = formString(formData, "id");
  if (!z.string().uuid().safeParse(id).success) return;
  const category = await prisma.cmsCategory.findFirst({
    where: { id, organizationId: principal.organizationId, deletedAt: null },
    select: { id: true },
  });
  if (!category) return;
  await prisma.$transaction(async (transaction) => {
    await transaction.cmsCategory.delete({ where: { id } });
    await writeCmsAudit(transaction, principal, "deleted", "category", id);
  });
  revalidatePath("/admin/cms/categories");
  revalidatePath("/admin/cms/posts");
}

export async function saveCmsTag(
  _previous: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const principal = await requireCmsPermission("cms:manage");
  const parsed = z.object({
    id: z.string().uuid().optional(),
    name: z.string().trim().min(2).max(60),
    slug: z.string().trim().max(80).optional(),
  }).safeParse({
    id: formString(formData, "id") || undefined,
    name: formString(formData, "name"),
    slug: formString(formData, "slug") || undefined,
  });
  if (!parsed.success) return contentResult("Enter a tag name and valid slug.");
  const slug = slugify(parsed.data.slug || parsed.data.name);
  if (!slug) return contentResult("Enter a valid tag slug.");
  try {
    await prisma.$transaction(async (transaction) => {
      const current = parsed.data.id
        ? await transaction.cmsTag.findFirst({
            where: {
              id: parsed.data.id,
              organizationId: principal.organizationId,
              deletedAt: null,
            },
            select: { id: true },
          })
        : null;
      if (parsed.data.id && !current) throw new Error("Tag not found.");
      const result = current
        ? await transaction.cmsTag.update({
            where: { id: current.id },
            data: { name: parsed.data.name, slug },
            select: { id: true },
          })
        : await transaction.cmsTag.create({
            data: {
              organizationId: principal.organizationId,
              name: parsed.data.name,
              slug,
            },
            select: { id: true },
          });
      await writeCmsAudit(
        transaction,
        principal,
        current ? "updated" : "created",
        "tag",
        result.id
      );
    });
    revalidatePath("/admin/cms/tags");
    revalidatePath("/admin/cms/posts");
    return {
      error: null,
      success: parsed.data.id ? "Tag updated." : "Tag created.",
    };
  } catch (error) {
    if (isUniqueConstraintError(error)||error instanceof Error&&error.message==="Reserved former URL") return contentResult("That tag slug is in use.");
    if (error instanceof Error && error.message === "Tag not found.") {
      return contentResult(error.message);
    }
    throw error;
  }
}

export async function deleteCmsTag(formData: FormData) {
  const principal = await requireCmsPermission("cms:manage");
  const id = formString(formData, "id");
  if (!z.string().uuid().safeParse(id).success) return;
  const tag = await prisma.cmsTag.findFirst({
    where: { id, organizationId: principal.organizationId, deletedAt: null },
    select: { id: true },
  });
  if (!tag) return;
  await prisma.$transaction(async (transaction) => {
    await transaction.cmsTag.delete({ where: { id } });
    await writeCmsAudit(transaction, principal, "deleted", "tag", id);
  });
  revalidatePath("/admin/cms/tags");
  revalidatePath("/admin/cms/posts");
}

export async function changeCmsPostStatus(formData: FormData) {
  const principal = await requireCmsPermission("cms:manage");
  const id = formString(formData, "id");
  const status = statusSchema.safeParse(formString(formData, "status"));
  if (!z.string().uuid().safeParse(id).success || !status.success) return;
  const current = await prisma.cmsPost.findFirst({
    where: { id, organizationId: principal.organizationId, deletedAt: null },
    select: { id: true, status: true, publishedAt: true, locale: true },
  });
  if (!current||await prisma.cmsSetting.findFirst({where:{organizationId:principal.organizationId,key:"review:post:"+id}})) return;
  await prisma.$transaction(async (transaction) => {
    const source = await readSource(transaction,principal.organizationId,id);
    await transaction.cmsPost.update({
      where: { id },
      data: {
        status: status.data as CmsContentStatus,
        publishedAt: source ? sourceDate(source) :
          status.data === "PUBLISHED"
            ? current.publishedAt ?? new Date()
            : null,
      },
    });
    await writeCmsAudit(transaction, principal, "status_changed", "post", id);
  });
  revalidatePath("/admin/cms/posts");
  revalidatePath("/[lang]", "page");
  revalidatePath("/[lang]/media/news/[slug]", "page");
  revalidatePath(`/${current.locale}/media/news`);
}
