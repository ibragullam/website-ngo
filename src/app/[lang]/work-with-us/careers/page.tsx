import {seo} from "@/lib/seo";
import { ArrowDown, ArrowUpRight, BookOpen, Globe2, Handshake, Heart, ShieldCheck, UserRound } from "lucide-react";
import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteLayout } from "@/components/site/site-layout";
import { PublicJobList } from "@/components/recruitment/public-job-list";
import { getMessages } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/locales";
import { careerCopy } from "@/lib/career-copy";
import { getCandidatePrincipal } from "@/lib/candidate-auth";
import type { JobParams } from "@/features/recruitment/data";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const copy = getMessages(lang).careers;
  return seo(lang,"work-with-us/careers",copy.title,copy.description);
}

async function AccountLink({ locale }: { locale: Locale }) {
  const candidate = await getCandidatePrincipal();
  const t = careerCopy(locale);
  return <Link className="vac-login" href={candidate ? "/dashboard?lang=" + locale : "/auth/login"}>
    <UserRound />{candidate ? t.account : t.login}<ArrowUpRight />
  </Link>;
}

export default async function CareersPage({ params, searchParams }: {
  params: Promise<{ lang: string }>; searchParams: Promise<JobParams>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const messages = getMessages(lang);
  const copy = messages.careers;
  const t = careerCopy(lang);
  const icons = [Globe2, BookOpen, Handshake, Heart];
  return (
    <SiteLayout path="work-with-us/careers" locale={lang} messages={messages}>
      <div className="vacancies">
        <header className="vac-hero">
          <Image src="/hero-community.jpg" fill sizes="100vw" preload alt="" />
          <div className="site-container">
            <p className="vac-kicker">{copy.eyebrow}</p>
            <h1>{t.title}<br /><em>{t.accent}</em></h1>
            <p className="vac-lead">{t.intro}</p>
            <div className="vac-actions">
              <a className="vac-btn gold" href="#opportunities">{t.browse}<ArrowDown /></a>
              <Suspense fallback={null}><AccountLink locale={lang} /></Suspense>
            </div>
          </div>
        </header>
        <div id="opportunities" className="vac-board">
          <Suspense fallback={<div aria-busy="true" className="site-container career-list-loading" />}>
            <PublicJobList copy={copy} locale={lang} searchParams={searchParams} />
          </Suspense>
        </div>
        <section className="site-container vac-section">
          <p className="vac-kicker">Hand in Hand Eastern Africa</p>
          <h2>{t.why}</h2>
          <div className="vac-values">{t.values.map(([name, text], i) => {
            const Icon = icons[i];
            return <article key={name}><Icon aria-hidden="true" /><h3>{name}</h3><p>{text}</p></article>;
          })}</div>
        </section>
        <section className="vac-path"><div className="site-container vac-section">
          <h2>{t.process}</h2>
          <ol>{t.stages.map((stage,i) => <li key={stage}><span>0{i+1}</span>{stage}</li>)}</ol>
        </div></section>
        <section className="site-container vac-section vac-faq">
          <h2>{t.faq}</h2>
          <div>{t.questions.map(([q,a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          <aside className="vac-warning"><ShieldCheck /><div><strong>{t.safety}</strong><p>{t.warning}</p></div></aside>
        </section>
      </div>
    </SiteLayout>
  );
}
