import { ThemeToggle } from "@/components/theme-toggle";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteBrandLogo } from "@/components/site/site-brand-logo";
import { Toggle } from "@/components/recruitment/career-tools";
import { prisma } from "@/lib/prisma";
import { requireCandidate } from "@/lib/candidate-auth";
import { careerCopy } from "@/lib/career-copy";
import { getMessages } from "@/lib/i18n";
import { isLocale } from "@/lib/locales";
import { activeJobs } from "@/features/recruitment/data";
import { alertState } from "@/features/recruitment/alerts";
import { candidateSignOut } from "./actions";
import type { RecruitmentApplicationStatus } from "@/generated/prisma/client";

export const metadata: Metadata = { title: "My applications", robots: { index:false, follow:false } };
export const instant = false;

export default async function CandidateDashboardPage({ searchParams }: {
  searchParams: Promise<{ submitted?: string; lang?: string }>;
}) {
  const candidate = await requireCandidate("/dashboard");
  const params = await searchParams;
  const locale = params.lang && isLocale(params.lang) ? params.lang : "en";
  const t = careerCopy(locale);
  const label = (en: string, sw: string, fr: string) => ({en,sw,fr})[locale];
  const stage: Record<RecruitmentApplicationStatus,string> = {
    APPLIED: label("Applied","Imetumwa","Envoyée"), NEW: t.fresh,
    SCREENING: label("Screening","Uchambuzi","Présélection"),
    IN_REVIEW: label("In review","Inakaguliwa","En cours"),
    SHORTLISTED: label("Shortlisted","Umechaguliwa awali","Présélectionnée"),
    INTERVIEW: t.stages[2], INTERVIEW_APPROVED: label("Interview approved","Usaili umeidhinishwa","Entretien approuvé"),
    INTERVIEW_REJECTED: label("Interview declined","Usaili umekataliwa","Entretien refusé"),
    OFFER: label("Offer","Ofa","Offre"), HIRED: label("Hired","Umeajiriwa","Embauché"),
    REJECTED: label("Not selected","Hukuchaguliwa","Non retenue"),
    WITHDRAWN: label("Withdrawn","Limeondolewa","Retirée"),
  };
  const copy = getMessages(locale).careers;
  const base = "/" + locale + "/work-with-us/careers";
  const candidateId = candidate.id;
  const [applications, items, alerts] = await Promise.all([
    prisma.recruitmentApplication.findMany({
      where: { candidateId,organization:activeJobs().organization },
      select: {
        id:true, publicStage:true, submittedAt:true,
        job:{select:{jobCode:true,title:true,department:true,slug:true,status:true,deletedAt:true,closingAt:true,organization:{select:{slug:true,deletedAt:true}}}},
      },
      orderBy: {submittedAt:"desc"},
    }),
    prisma.candidateJobItem.findMany({
      where: {candidateId, job:{ ...activeJobs(), applications:{none:{candidateId}} }},
      select: {saved:true,draft:true,job:{select:{id:true,jobCode:true,title:true,slug:true,location:true}}},
      orderBy:{updatedAt:"desc"},
    }),
    alertState(candidateId),
  ]);
  const recent = applications.find(a => a.id === params.submitted);
  const today = new Date().setUTCHours(0,0,0,0);
  const work = items.filter(item => item.saved || item.draft);
  const counters = [
    [label("Submitted","Yaliyotumwa","Envoyées"),applications.length],
    [stage.IN_REVIEW,applications.filter(a => ["Received","Under review","Shortlisted"].includes(a.publicStage)).length],
    [label("Interviews","Usaili","Entretiens"),applications.filter(a => a.publicStage==="Interview scheduled").length],
  ];
  return <main className="public-site candidate-dashboard vacancies" lang={locale}>
    <header className="candidate-dashboard-header">
      <Link aria-label="Hand in Hand Eastern Africa" className="site-brand" href={base}><SiteBrandLogo className="site-brand-logo" /></Link>
      <nav aria-label={t.account}>
        <Link href="/candidate/dashboard">Candidate portal</Link><ThemeToggle locale={locale} />
        <Link href={base}>{t.browse}</Link>
        <form action={candidateSignOut}><button type="submit">{label("Sign out","Ondoka","Déconnexion")}</button></form>
      </nav>
    </header>
    <div className="site-container vac-section">
      <p className="vac-kicker">{t.account}</p>
      <h1>{label("Welcome","Karibu","Bienvenue")}, {candidate.fullName}</h1>
      {recent && <div role="status" className="vac-confirm"><strong>{copy.successTitle}</strong> {copy.referenceLabel} · {recent.id}</div>}
      <div className="vac-stats">{counters.map(([title,count]) => <div key={title}><strong>{count}</strong>{title}</div>)}</div>
      <h2>{t.account}</h2>
      {applications.map(a => {
        const job = a.job;
        const open = !job.deletedAt && !job.organization.deletedAt && job.organization.slug === activeJobs().organization.slug &&
          job.status === "PUBLISHED" && (!job.closingAt || job.closingAt.getTime() >= today);
        return <article key={a.id} className="vac-record">
          <div className="vac-line">
            <div><p className="vac-kicker">{job.department}</p>
              <h3>{open ? <Link href={base+"/"+job.slug}>{job.title}</Link> : job.title}</h3><small>{job.jobCode}</small>
            </div>
            <strong className="vac-status">{a.publicStage}</strong>
          </div>
          <p>{a.submittedAt.toLocaleDateString(locale,{dateStyle:"medium"})} · {copy.referenceLabel} · {a.id}</p>
          <Link href={"/candidate/applications/"+a.id}>View application</Link>
        </article>;
      })}
      {!applications.length && <div className="vac-empty"><h3>{label("No applications yet","Hujatuma ombi","Aucune candidature")}</h3>
        <Link className="vac-btn" href={base}>{t.browse}</Link></div>}
      <h2>{t.saved} · {label("Drafts","Rasimu","Brouillons")}</h2>
      {work.map(({job,draft,saved}) => <article className="vac-record vac-line" key={job.id}>
        <Link href={base+"/"+job.slug}><strong>{job.title}</strong> · {job.jobCode} · {job.location}</Link>
        <div className="vac-actions">
          {saved && <Toggle signedIn locale={locale} callback="/dashboard" value={{kind:"save",jobId:job.id,enabled:false}} />}
          <Link className="vac-btn" href={base+"/"+job.slug+"/apply"}>{draft ? t.resume : copy.applyCta}</Link>
        </div>
      </article>)}
      {!work.length && <Link className="vac-tool" href={base}>{t.browse} →</Link>}
      {(alerts.available || alerts.enabled) && <aside className="vac-alert">
        <Toggle signedIn callback="/dashboard" locale={locale} value={{kind:"alerts",locale,enabled:!alerts.enabled}} />
        <p>{t.alertHelp}</p>
      </aside>}
    </div>
  </main>;
}
