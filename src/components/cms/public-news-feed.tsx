import { ArrowRight, Newspaper } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { findCmsOrganizationId } from "@/features/cms/shared";
import type { SiteMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";
import { prisma } from "@/lib/prisma";

export async function PublicNewsFeed({
  locale,
  copy,
}: {
  locale: Locale;
  copy: SiteMessages["news"];
}) {
  const organizationId = await findCmsOrganizationId();
  const posts = await prisma.cmsPost.findMany({
    where: {
      organizationId,
      locale,
      status: "PUBLISHED",
      deletedAt: null,
      publishedAt: { lte:new Date() },
    },
    orderBy: { publishedAt: "desc" },
    take: 30,
    select: {
      title: true,
      slug: true,
      excerpt: true,
      publishedAt: true,
      featuredMedia: { select: { storageKey: true, altText: true } },
    },
  });

  return (
    <section className="site-section">
      <div className="site-container">
        {posts.length ? (
          <div className="cms-public-post-grid">
            {posts.map((post) => (
              <article className="cms-public-post-card" key={post.slug}>
                {post.featuredMedia ? (
                  <Image
                    alt={post.featuredMedia.altText ?? post.title}
                    height={420}
                    src={`/uploads/cms/${post.featuredMedia.storageKey}`}
                    unoptimized
                    width={720}
                  />
                ) : null}
                <div className="cms-public-post-copy">
                  <time dateTime={post.publishedAt?.toISOString()}>
                    {post.publishedAt?.toLocaleDateString(locale, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </time>
                  <h2><Link href={`/${locale}/media/news/${post.slug}`}>{post.title}</Link></h2>
                  {post.excerpt ? <p>{post.excerpt}</p> : null}
                  <Link className="site-text-link" href={`/${locale}/media/news/${post.slug}`}>
                    Read article
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="site-empty-state">
            <span className="site-empty-icon">
              <Newspaper aria-hidden="true" className="size-7" />
            </span>
            <p className="site-eyebrow">{copy.emptyLabel}</p>
            <h2>{copy.emptyTitle}</h2>
            <p>{copy.emptyDescription}</p>
            <div className="site-empty-actions">
              <Link className="site-text-link" href={`/${locale}/what-we-do/programs`}>
                {copy.programsCta}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link className="site-text-link" href={`/${locale}/contact`}>
                {copy.contactCta}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
