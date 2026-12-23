import {former} from "@/lib/slug-history";
import {getPublishedJob} from "@/features/recruitment/data";
import {seo,JsonLd} from "@/lib/seo";
import {validSlug} from "@/lib/navigation";
import {ORGANIZATION_NAME} from "@/lib/branding";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PublicJobDetail } from "@/components/recruitment/public-job-detail";
import { SiteLayout } from "@/components/site/site-layout";
import { getMessages } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/locales";

export async function generateMetadata({params}:{params:Promise<{lang:string;slug:string}>}):Promise<Metadata>{
  const {lang,slug}=await params;
  if(!isLocale(lang)||!validSlug(slug))notFound();
  const job=await getPublishedJob(slug);
  if(!job)return former("job",lang,slug,false);

  return seo(lang,"work-with-us/careers/"+slug,job.title,job.summary,true);
}

export const instant = false;

export default async function CareerJobPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();

  if(!validSlug(slug))notFound();
  const job=await getPublishedJob(slug);
  if(!job)return former("job",lang,slug,false);
  const locale: Locale = lang;
  const messages = getMessages(locale);
  const copy = messages.careers;

  return (
    <SiteLayout locale={locale} messages={messages} path={"work-with-us/careers/"+slug} title={job.title}>
      {job.publishedAt && job.location && job.workplaceType!=="REMOTE" && <JsonLd value={{
        "@type":"JobPosting",identifier:{"@type":"PropertyValue",value:job.jobCode},
        title:job.title,description:[job.description,job.responsibilities,job.requirements].join("\n"),
        datePosted:job.publishedAt.toISOString(),validThrough:job.closingAt?.toISOString().slice(0,10),
        hiringOrganization:{"@type":"NGO",name:ORGANIZATION_NAME},jobLocation:{"@type":"Place",address:job.location}
      }}/ >}
      <section className="site-section">
        <div className="site-container">
          <Suspense fallback={<div aria-busy="true" className="career-list-loading" />}>
            <PublicJobDetail copy={copy} locale={locale} slug={slug} />
          </Suspense>
        </div>
      </section>
    </SiteLayout>
  );
}
