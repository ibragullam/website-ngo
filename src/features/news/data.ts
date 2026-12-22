import type { Prisma } from "@/generated/prisma/client";
import type { Locale } from "@/lib/locales";
import { prisma } from "@/lib/prisma";
import { findCmsOrganizationId } from "@/features/cms/shared";
import { sourceKey, featureKey, sourceSchema, storyPhoto, type Story } from "./model";

export async function readSource(db: Pick<Prisma.TransactionClient, "cmsSetting">, organizationId: string, id: string) {
  const row = await db.cmsSetting.findUnique({
    where: { organizationId_key: { organizationId, key: sourceKey(id) } },
  });
  return sourceSchema.safeParse(row?.value).data;
}

export async function postDetails(organizationId: string, id: string) {
  const [source, flag] = await Promise.all([
    readSource(prisma, organizationId, id),
    prisma.cmsSetting.findUnique({where:{organizationId_key:{organizationId,key:featureKey(id)}}}),
  ]);
  return {source, featured: flag?.value === true};
}

export async function publishedNews(locale: Locale, limit?: number): Promise<Story[]> {
  const organizationId = await findCmsOrganizationId();
  const where = {organizationId, locale, status:"PUBLISHED" as const, deletedAt:null, publishedAt:{lte:new Date()}};
  const select = {
    id:true, title:true, slug:true, excerpt:true, publishedAt:true,
    featuredMedia:{select:{storageKey:true,altText:true}},
    categories:{where:{category:{deletedAt:null}}, select:{category:{select:{name:true}}}},
  } as const;
  const orderBy = [{publishedAt:"desc" as const},{id:"desc" as const}];
  const [posts, flags] = await Promise.all([
    prisma.cmsPost.findMany({where,select,orderBy,take:limit}),
    prisma.cmsSetting.findMany({where:{organizationId,key:{startsWith:featureKey("")}},select:{key:true}}),
  ]);
  const featured = new Set(flags.map(f=>f.key.slice(featureKey("").length)));
  // Editors may feature older stories without replacing the newest chronological list.
  if (limit && featured.size) {
    const extra = await prisma.cmsPost.findMany({
      where:{...where,id:{in:[...featured],notIn:posts.map(p=>p.id)}},select,orderBy,take:limit,
    });
    posts.push(...extra);
  }
  const sources = await prisma.cmsSetting.findMany({
    where:{organizationId,key:{in:posts.map(post=>sourceKey(post.id))}},
    select:{key:true,value:true},
  });
  const urls = new Map(sources.map(row=>[row.key,sourceSchema.safeParse(row.value).data?.url]));
  return posts.map(p=>({
    title:p.title, excerpt:p.excerpt, slug:p.slug, date:p.publishedAt!.toISOString(),
    category:p.categories.map(c=>c.category.name).join(" · ") || ({en:"News",sw:"Habari",fr:"Actualit\u00e9s"})[locale],
    featured:featured.has(p.id), sourceUrl:urls.get(sourceKey(p.id)) ?? null,
    imageAlt:p.featuredMedia?.altText || "",
    imageUrl:storyPhoto(p.slug,p.featuredMedia),
  }));
}
