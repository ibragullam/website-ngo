import {seo} from "@/lib/seo";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PageHero } from "@/components/site/page-hero";
import { ProgramCard } from "@/components/site/program-card";
import { SiteLayout } from "@/components/site/site-layout";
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

  return seo(lang,"what-we-do/programs",messages.programs.title,messages.programs.description);
}

export default async function ProgramsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const messages = getMessages(locale);
  const copy = messages.programs;

  return (
    <SiteLayout path="what-we-do/programs" locale={locale} messages={messages}>
      <PageHero
        description={copy.description}
        eyebrow={copy.eyebrow}
        title={copy.title}
      />
      <section className="site-section">
        <div className="site-container">
          <div className="programs-intro">
            <div>
              <p className="site-eyebrow">{copy.introLabel}</p>
              <h2>{copy.introTitle}</h2>
            </div>
            <p>{copy.introDescription}</p>
          </div>
          <div className="program-grid program-grid-all">
            {copy.items.map((program, index) => (
              <ProgramCard
                index={index}
                key={program.name}
                program={program}
              />
            ))}
          </div>
        </div>
      </section>
      <section className="site-program-cta">
        <div className="site-container site-program-cta-inner">
          <div>
            <p className="site-eyebrow">{copy.closingLabel}</p>
            <h2>{copy.closingTitle}</h2>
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
