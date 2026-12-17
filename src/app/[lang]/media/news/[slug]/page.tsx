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

  return (
    <article className="cms-public-article">
      <div className="site-container">
        <p className="site-eyebrow">{entry("media/news")?.label[locale]}</p>
        <h1>{post.title}</h1>
        {post.publishedAt ? (
          <time dateTime={post.publishedAt.toISOString()}>
            {post.publishedAt.toLocaleDateString(locale, {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </time>
        ) : null}
        {post.featuredMedia ? (
          <Image
            alt={post.featuredMedia.altText ?? post.title}
            className="cms-public-article-image"
            height={700}
            src={`/uploads/cms/${post.featuredMedia.storageKey}`}
            unoptimized
            width={1200}
          />
        ) : null}
        <MarkdownContent content={post.content} />
      </div>
    </article>
  );
}
