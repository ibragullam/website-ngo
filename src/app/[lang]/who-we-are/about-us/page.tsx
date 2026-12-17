import {seo} from "@/lib/seo";
import {
  ArrowRight,
  BarChart3,
  Handshake,
  Leaf,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHero } from "@/components/site/page-hero";
import { SiteLayout } from "@/components/site/site-layout";
import { getMessages } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/locales";

const valueIcons = [Handshake, ShieldCheck, BarChart3, Leaf];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return seo(lang,"who-we-are/about-us",getMessages(lang).header.about,getMessages(lang).about.description);
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const messages = getMessages(locale);
  const copy = messages.about;

  return (
    <SiteLayout path="who-we-are/about-us" locale={locale} messages={messages}>
      <PageHero
        description={copy.description}
        eyebrow={copy.eyebrow}
        title={
          <>
            {copy.titleFirst}
            <br />
            {copy.titleSecond}
          </>
        }
      />

      <section className="site-section">
        <div className="site-container about-story-grid">
          <div className="about-story-art" aria-hidden="true">
            <div className="about-story-sun" />
            <div className="about-story-hill about-story-hill-back" />
            <div className="about-story-hill about-story-hill-front" />
            <span className="about-story-word">{copy.storyTitle}</span>
            <span className="about-story-caption">{copy.storyArt}</span>
          </div>
          <div className="about-story-copy">
            <p className="site-eyebrow">{copy.storyLabel}</p>
            <h2>{copy.storyTitle}</h2>
            <p>{copy.storyFirst}</p>
            <p>{copy.storySecond}</p>
            <Link className="site-text-link" href={`/${locale}/what-we-do/programs`}>
              {copy.storyLink}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="about-impact-band">
        <div className="site-container about-impact-grid">
          {copy.stats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
        <p className="about-impact-note">{copy.statsNote}</p>
      </section>

      <section className="site-section site-values-section">
        <div className="site-container">
          <div className="site-section-heading">
            <p className="site-eyebrow">{copy.valuesLabel}</p>
            <h2>{copy.valuesTitle}</h2>
            <p>{copy.valuesDescription}</p>
          </div>
          <div className="site-values-grid">
            {copy.values.map((value, index) => {
              const Icon = valueIcons[index];
              return (
                <article className="site-value-card" key={value.title}>
                  <span className="site-value-icon">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="site-join-banner">
        <div aria-hidden="true" className="join-banner-pattern" />
        <div className="site-container site-join-content">
          <div>
            <p className="site-eyebrow">{copy.closingLabel}</p>
            <h2>{copy.closingTitle}</h2>
            <p>{copy.closingDescription}</p>
          </div>
          <Link className="site-button site-button-red" href={`/${locale}/contact`}>
            {copy.closingCta}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}
