import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { draftSchema } from "@/features/recruitment/preferences";
import { careerCopy } from "@/lib/career-copy";
import { candidateJobState, getPublishedJob } from "@/features/recruitment/data";
import type { SiteMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";

import {
  CandidateApplicationGate,
  PublicApplicationForm,
} from "./public-application-form";
import { getCandidatePrincipal } from "@/lib/candidate-auth";

export async function PublicJobApplication({
  slug,
  locale,
  copy,
}: {
  slug: string;
  locale: Locale;
  copy: SiteMessages["careers"];
}) {
  const job = await getPublishedJob(slug);
  if (!job) notFound();
  const candidate = await getCandidatePrincipal();
  const { items, applications } = await candidateJobState(candidate?.id, [job.id]);
  const draft = draftSchema.safeParse(items[0]?.draft);
  const t = careerCopy(locale);
  if (applications.length) return <section className="career-application-success">
    <h2>{t.applied}</h2><Link className="vac-btn" href={"/dashboard?lang="+locale}>{t.account}</Link>
  </section>;

  return (
    <div className="career-apply-layout">
      <Link className="career-back-link" href={`/${locale}/work-with-us/careers/${job.slug}`}>
        <ArrowLeft aria-hidden="true" />
        {copy.backToJobs}
      </Link>
      {candidate ? (
        <PublicApplicationForm
          candidate={candidate}
          draft={draft.data}
          copy={copy}
          jobId={job.id}
          jobTitle={job.title}
          locale={locale}
        />
      ) : (
        <CandidateApplicationGate copy={copy} locale={locale} slug={job.slug} />
      )}
    </div>
  );
}
