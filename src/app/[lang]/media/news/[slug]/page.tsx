import {readSource} from "@/features/news/data";
import {labels,storyPhoto} from "@/features/news/model";
import {socialImage} from "@/features/cms/blocks";
import {excerpt} from "@/features/cms/blocks";
import {former} from "@/lib/slug-history";
import {seo,JsonLd} from "@/lib/seo";
import {validSlug,entry} from "@/lib/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MarkdownContent } from "@/components/cms/markdown-content";
import { SiteLayout } from "@/components/site/site-layout";
import { findCmsOrganizationId } from "@/features/cms/shared";
import { getMessages } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/locales";
import { prisma } from "@/lib/prisma";

export const instant = false;

async function findPublishedPost(locale: Locale, slug: string) {
  if(!validSlug(slug))notFound();
  const organizationId = await findCmsOrganizationId();
  return prisma.cmsPost.findFirst({
    where: {
      organizationId,
      locale,
      slug,
      status: "PUBLISHED",
      deletedAt: null,
      publishedAt: { lte:new Date() },
    },
    select: {
      id:true, organizationId:true, categories:{where:{category:{deletedAt:null}},select:{category:{select:{name:true}}}},
      title: true,
      excerpt: true,
      content: true,
      seoTitle: true,
      seoDescription: true,
      publishedAt: true,
      featuredMedia: { select: { storageKey: true, altText: true } },
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const post = await findPublishedPost(lang, slug);
  if (!post) return former("post",lang,slug);
  return seo(lang,"media/news/"+slug,post.seoTitle||post.title,post.seoDescription||post.excerpt||excerpt(post.content),true,false,socialImage(post.content)??(post.featuredMedia?"/uploads/cms/"+post.featuredMedia.storageKey:undefined));
}

export default async function CmsNewsPostPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const post=await findPublishedPost(lang,slug);
  if(!post)return former("post",lang,slug);
  const locale: Locale = lang;

  return (
    <SiteLayout path={"media/news/"+slug} title={post.title} fallbackPath="media/news" locale={locale} messages={getMessages(locale)}>
      <JsonLd value={{"@type":"NewsArticle",headline:post.title,datePublished:post.publishedAt?.toISOString(),inLanguage:locale}}/>
      <CmsNewsArticle locale={locale} slug={slug} />
    </SiteLayout>
  );
}

async function CmsNewsArticle({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const post = await findPublishedPost(locale, slug);
  if (!post) notFound();
  const image = storyPhoto(slug,post.featuredMedia);
  const source = await readSource(prisma,post.organizationId,post.id);

  return (
    <article className="cms-public-article">
      <div className="site-container">
        <p className="site-eyebrow">{post.categories.map(c=>c.category.name).join(" \u00b7 ") || entry("media/news")?.label[locale]}</p>
        <h1>{post.title}</h1>
        {post.publishedAt ? (
          <time dateTime={post.publishedAt.toISOString()}>
            {post.publishedAt.toLocaleDateString(locale, {
              timeZone:"UTC", day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
        ) : null}
        {image ? (
          <Image
            alt={post.featuredMedia?.altText ?? ""}
            className="cms-public-article-image"
            height={700}
            src={image}
            sizes="(max-width: 900px) 95vw, 900px"
            width={1200}
          />
        ) : null}
        {(!source || post.content!==source.caption.trim()) && <MarkdownContent content={post.content} />}
        {source && <section className="news-original">
          <h2>{labels[locale].caption}</h2>
          <p>{source.caption}</p>
          <a className="site-text-link" href={source.url} target="_blank" rel="noreferrer">{labels[locale].source} &nearr;</a>
        </section>}
      </div>
    </article>
  );
}
