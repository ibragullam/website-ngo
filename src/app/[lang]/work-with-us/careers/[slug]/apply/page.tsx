import {former} from "@/lib/slug-history";
import {getPublishedJob} from "@/features/recruitment/data";
import {seo} from "@/lib/seo";
import {validSlug} from "@/lib/navigation";

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PublicJobApplication } from "@/components/recruitment/public-job-application";
import { SiteLayout } from "@/components/site/site-layout";
import { getMessages } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/locales";

export async function generateMetadata({params}:{params:Promise<{lang:string;slug:string}>}):Promise<Metadata>{
  const {lang,slug}=await params;
  if(!isLocale(lang)||!validSlug(slug))notFound();
  const job=await getPublishedJob(slug);
  if(!job)return former("job",lang,slug,true);
  const copy=getMessages(lang).careers;
  return seo(lang,"work-with-us/careers/"+slug+"/apply",copy.title+" · "+job.title,job.summary,false);
}

export const instant = false;

export default async function CareerApplicationPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();

  if(!validSlug(slug))notFound();
  const job=await getPublishedJob(slug);
  if(!job)return former("job",lang,slug,true);
  const locale: Locale = lang;
  const messages = getMessages(locale);
  const copy = messages.careers;

  return (
    <SiteLayout locale={locale} messages={messages} path={"work-with-us/careers/"+slug+"/apply"} title={job.title}>
      
      <section className="site-section">
        <div className="site-container">
          <Suspense fallback={<div aria-busy="true" className="career-list-loading" />}>
            <PublicJobApplication copy={copy} locale={locale} slug={slug} />
          </Suspense>
        </div>
      </section>
    </SiteLayout>
  );
}
