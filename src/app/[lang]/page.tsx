import { Members } from "@/components/site/members";
import { MissionVision } from "@/components/site/mission";
import {Approach} from "@/components/site/approach";
import {HomePartners} from "@/features/partners/section";
import {demoMode} from "@/config/demo";
import {PublishedHighlights} from "@/components/site/collections";
import {PreviewHome} from "@/components/site/editorial";
import {Impact} from "@/features/impact/section";
import {seo} from "@/lib/seo";
import {
  ArrowRight,
  BadgeCheck,
} from "lucide-react";
import { DirectorMessage } from "@/components/site/director-message";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { HeroPhotoCarousel } from "@/components/site/hero-photo-carousel";
import { Suspense } from "react";
import { HomeNews, NewsLoading } from "@/features/news/section";
import { ProgramCard } from "@/components/site/program-card";
import { SiteLayout } from "@/components/site/site-layout";
import { getPublicCmsSettings } from "@/lib/cms-public";
import { getMessages } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/locales";

export const instant = false;


export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const messages = getMessages(lang);

  return seo(lang,"",messages.header.home,messages.home.description);
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const messages = getMessages(locale);
  const copy = messages.home;
  const settings = await getPublicCmsSettings();
  if(await demoMode())return <SiteLayout locale={locale} messages={messages}><PreviewHome locale={locale} newsEnabled={settings.newsSectionEnabled}/><HomePartners l={locale}/></SiteLayout>;


  return (
    <SiteLayout homepage path="" locale={locale} messages={messages}>
      <section className="site-hero live-cover">
        <div className="site-container site-hero-grid">
          <div className="site-hero-copy">
            <div className="site-hero-badge">
              <BadgeCheck aria-hidden="true" className="size-4" />
              {copy.badge}
            </div>
            <h1>
              {copy.titleFirst}
              <br />
              <em>{copy.titleSecond}</em>
            </h1>
            <p className="site-hero-description">{copy.description}</p>
            <div className="site-hero-actions">
              <Link
                className="site-button site-button-red"
                href={`/${locale}/what-we-do/programs`}
              >
                {copy.programsCta}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                className="site-button site-button-outline"
                href={`/${locale}/who-we-are/about-us`}
              >
                {copy.aboutCta}
              </Link>
            </div>
          </div>
          <div className="hero-frame"><HeroPhotoCarousel /></div>
        </div>
      </section>
      <Impact l={locale} position="After hero"/>

      <MissionVision locale={locale} home />
      <Approach locale={locale} home/>
      <Members locale={locale} />

      <section className="site-section site-program-preview">
        <div className="site-container">
          <div className="site-section-heading site-section-heading-row">
            <div>
              <p className="site-eyebrow">{copy.impactLabel}</p>
              <h2>{copy.impactTitle}</h2>
              <p>{copy.impactDescription}</p>
            </div>
          </div>
          <div className="program-grid">
            {messages.programs.items.slice(0, 3).map((program, index) => (
              <ProgramCard
                index={index}
                key={program.name}
                program={program}
              />
            ))}
          </div>
          <Link
            className="site-button site-button-blue home-programs-link"
            href={`/${locale}/what-we-do/programs`}
          >
            {copy.allPrograms}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      <HomePartners l={locale} position="Before highlights"/>
      <PublishedHighlights locale={locale}/>
      <Impact l={locale} position="Before news"/>
      <HomePartners l={locale} position="Before news"/>
      {settings.newsSectionEnabled ? (
        <Suspense fallback={<NewsLoading locale={locale}/>}>
          <HomeNews locale={locale} title={settings.newsSectionTitle} limit={settings.newsSectionCount}/>
        </Suspense>
      ) : null}

      <HomePartners l={locale} position="Before team"/>
      <DirectorMessage locale={locale} />

      <HomePartners l={locale} position="Before contact"/>
      <Impact l={locale} position="Before contact"/>
          </SiteLayout>
  );
}
