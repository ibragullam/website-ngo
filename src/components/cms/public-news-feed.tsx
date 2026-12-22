import { ArrowRight, Newspaper } from "lucide-react";
import { NewsCards } from "@/components/site/news-updates-section";
import Link from "next/link";

import { publishedNews } from "@/features/news/data";
import type { SiteMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";


export async function PublicNewsFeed({
  locale,
  copy,
}: {
  locale: Locale;
  copy: SiteMessages["news"];
}) {
  const posts = await publishedNews(locale);
  return (
    <section className="site-section">
      <div className="site-container">
        {posts.length ? (
          <NewsCards items={posts} locale={locale} archive />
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
