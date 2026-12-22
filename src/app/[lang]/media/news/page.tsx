import { Suspense } from "react";
import { NewsLoading } from "@/features/news/section";
import {PreviewSection} from "@/components/site/editorial";
import {headerMenus} from "@/lib/navigation";
import {seo} from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PageHero } from "@/components/site/page-hero";
import { SiteLayout } from "@/components/site/site-layout";
import { PublicNewsFeed } from "@/components/cms/public-news-feed";
import { getMessages } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/locales";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const messages = getMessages(lang);
  return seo(lang,"media/news",messages.news.title,messages.news.description);
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const messages = getMessages(locale);
  const copy = messages.news;

  return (
    <SiteLayout path="media/news" locale={locale} messages={messages}>
      <PageHero
        description={copy.description}
        eyebrow={copy.eyebrow}
        title={headerMenus[2].links[0].label[locale]}
      />
      <PreviewSection path="media/news" locale={locale}/>
      <Suspense fallback={<NewsLoading locale={locale}/>}><PublicNewsFeed copy={copy} locale={locale} /></Suspense>
    </SiteLayout>
  );
}
