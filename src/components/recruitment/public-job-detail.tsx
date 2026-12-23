import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { candidateJobState, getPublishedJob } from "@/features/recruitment/data";
import { getCandidatePrincipal } from "@/lib/candidate-auth";
import { careerCopy, employment, workplaces } from "@/lib/career-copy";
import type { SiteMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";
import { Share, Toggle } from "./career-tools";

export async function PublicJobDetail({ slug, locale, copy }: {
  slug: string; locale: Locale; copy: SiteMessages["careers"];
}) {
  const job = await getPublishedJob(slug);
  if (!job) notFound();
  const candidate = await getCandidatePrincipal();
  const { items, applications } = await candidateJobState(candidate?.id,[job.id]);
  const applied = applications.length > 0;
  const t = careerCopy(locale);
  const path = "/" + locale + "/work-with-us/careers/" + slug;
  const fields = [
    [copy.locationLabel, job.location], [copy.departmentLabel, job.department],
    [t.type, copy.employmentTypes[employment[job.employmentType]]],
    [t.place, copy.employmentTypes[workplaces[job.workplaceType]]],
    [copy.salaryLabel, job.salaryRange],
    [copy.closingLabel, job.closingAt?.toLocaleDateString(locale, { dateStyle: "long", timeZone: "UTC" })],
  ];
  return <div className="vacancies vac-detail">
    <Link className="vac-tool" href={`/${locale}/work-with-us/careers#opportunities`}><ArrowLeft />{copy.backToJobs}</Link>
    <div className="vac-columns">
      <article>
        <p className="vac-kicker">{job.department} ? {job.jobCode}</p><h1>{job.title}</h1><p className="vac-summary">{job.summary}</p>
        {[[copy.jobDescriptionLabel,job.description],[copy.responsibilitiesLabel,job.responsibilities],
          [copy.requirementsLabel,job.requirements],[copy.applicationTitle,t.questions[0][1]], [t.values[3][0],t.inclusion]].map(([title,body]) =>
          <section key={title}><h2>{title}</h2><p>{body}</p></section>)}
        <aside className="vac-warning"><ShieldCheck /><div><strong>{t.safety}</strong><p>{t.warning}</p></div></aside>
      </article>
      <aside className="vac-side">
        <h2>{t.overview}</h2>
        <dl>{fields.map(([name,value]) => value && <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        <div className="vac-sticky">
          <Link className="vac-btn" href={applied ? "/candidate/dashboard?lang="+locale : path+"/apply"}>
            {applied ? t.applied : items[0]?.draft ? t.resume : copy.applyCta}<ArrowUpRight />
          </Link>
        </div>
        <div className="vac-actions">
          {!applied && <Toggle signedIn={!!candidate} locale={locale} callback={path} value={{kind:"save",jobId:job.id,enabled:!items[0]?.saved}} />}
          <Share path={path} locale={locale} />
        </div>
      </aside>
    </div>
  </div>;
}
