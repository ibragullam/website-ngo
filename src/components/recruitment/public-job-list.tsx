import { ArrowRight, BriefcaseBusiness, CalendarDays, MapPin, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import type { Locale } from "@/lib/locales";
import type { SiteMessages } from "@/lib/i18n";
import { careerCopy, employment, workplaces } from "@/lib/career-copy";
import { getCandidatePrincipal } from "@/lib/candidate-auth";
import { candidateJobState, getPublishedJobs, type JobParams } from "@/features/recruitment/data";
import { alertState } from "@/features/recruitment/alerts";
import { Share, Toggle } from "./career-tools";

export async function PublicJobList({ locale, copy, searchParams }: {
  locale: Locale; copy: SiteMessages["careers"]; searchParams: Promise<JobParams>;
}) {
  const params = await searchParams;
  const read = (k: string) => typeof params[k] === "string" ? params[k] : "";
  const t = careerCopy(locale);
  const base = "/" + locale + "/work-with-us/careers";
  const candidate = await getCandidatePrincipal();
  const [{ jobs, page, pages, count, teams, locations, today, saved }, alerts] = await Promise.all([
    getPublishedJobs(params, candidate?.id), alertState(candidate?.id),
  ]);
  const { items, applications } = await candidateJobState(candidate?.id, jobs.map(job => job.id));
  const filters = new URLSearchParams();
  for (const key of ["q","country","team","location","type","mode","until","saved","sort"]) {
    if (read(key)) filters.set(key,read(key));
  }
  const link = (n: number) => base + "?" + new URLSearchParams({ ...Object.fromEntries(filters), page: String(n) }) + "#opportunities";
  const choices = (name: string, title: string, list: string[][]) =>
    <label>{title}<select name={name} defaultValue={read(name)}>
      <option value="">{t.all}</option>
      {list.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select></label>;
  const filtered = [...filters.keys()].some(key => key !== "sort");
  return <section className="site-container" aria-labelledby="vac-heading">
    <form key={filters.toString()} className="vac-search" role="search" method="get" action={base + "#opportunities"}>
      <div className="vac-searchbar">
        <label><Search /><input type="search" name="q" maxLength={100} aria-label={copy.searchLabel}
          placeholder={copy.searchPlaceholder} defaultValue={read("q")} /></label>
        <button className="vac-btn" type="submit">{copy.searchButton}<ArrowRight /></button>
      </div>
      <div className="vac-filters">
        {choices("location",copy.locationLabel,locations.map(x => [x.location,x.location]))}
        {choices("team",copy.departmentLabel,teams.map(x => [x.department,x.department]))}
        {choices("type",t.type,Object.entries(employment).map(([key,k]) => [key,copy.employmentTypes[k]]))}
        {choices("mode",t.place,Object.entries(workplaces).map(([key,k]) => [key,copy.employmentTypes[k]]))}
        <label>{t.country}<input name="country" maxLength={100} defaultValue={read("country")} placeholder={t.all} /></label>
        <label>{copy.closingLabel}<input name="until" type="date" defaultValue={read("until")} /></label>
      </div>
      <div className="vac-line">
        <label className="vac-sort"><SlidersHorizontal />{t.sort}
          <select name="sort" defaultValue={read("sort")}><option value="">{t.latest}</option><option value="deadline">{t.soon}</option></select>
        </label>
        {candidate && <label><input type="checkbox" name="saved" value="1" defaultChecked={saved} /> {t.saved}</label>}
        <a className="vac-tool" href={base + "#opportunities"}>{t.clear}</a>
      </div>
    </form>
    <div className="vac-line vac-heading">
      <h2 id="vac-heading">{copy.jobsLabel} <span>{count}</span></h2>
      {candidate && <Link className="vac-tool" href={"/candidate/dashboard?lang="+locale}>{t.account}<ArrowRight /></Link>}
    </div>
    {jobs.map(job => {
      const path = base + "/" + job.slug;
      const item = items.find(x => x.jobId === job.id);
      const applied = applications.some(x => x.jobId === job.id);
      const closing = job.closingAt && job.closingAt.getTime()-today.getTime() < 7*86400000;
      const fresh = job.publishedAt && today.getTime()-job.publishedAt.getTime() < 7*86400000;
      return <article className="vac-card" key={job.id}>
        <div>
          <div className="vac-tags"><span>{job.department}</span><span>{job.jobCode}</span>
            {closing ? <b className="soon">{t.soon}</b> : fresh && <b>{t.fresh}</b>}
          </div>
          <h3><Link href={path}>{job.title}</Link></h3>
          <div className="vac-meta">
            <span><MapPin />{job.location}</span>
            <span><BriefcaseBusiness />{copy.employmentTypes[employment[job.employmentType]]}</span>
            <span>{copy.employmentTypes[workplaces[job.workplaceType]]}</span>
          </div>
          <p>{job.summary}</p>
          {job.salaryRange && <p><strong>{copy.salaryLabel}</strong> · {job.salaryRange}</p>}
          {job.closingAt && <span className="vac-date"><CalendarDays />{copy.closingLabel} {job.closingAt.toLocaleDateString(locale,{dateStyle:"medium",timeZone:"UTC"})}</span>}
        </div>
        <div className="vac-card-actions">
          <div className="vac-actions">
            {!applied && <Toggle signedIn={!!candidate} locale={locale} callback={path} value={{kind:"save",jobId:job.id,enabled:!item?.saved}} />}
            <Share path={path} locale={locale} />
          </div>
          <Link className="vac-btn" href={applied ? "/candidate/dashboard?lang="+locale : path+"/apply"}>
            {applied ? t.applied : item?.draft ? t.resume : copy.applyCta}<ArrowRight />
          </Link>
          <Link className="vac-tool" href={path}>{copy.detailsCta}</Link>
        </div>
      </article>;
    })}
    {!count && <div className="vac-empty">
      <BriefcaseBusiness /><h3>{filtered ? copy.noResultsTitle : copy.emptyTitle}</h3>
      <p>{filtered ? copy.noResultsDescription : t.wait}</p>
      <div className="vac-actions">
        <Link className="vac-btn" href={filtered ? base+"#opportunities" : "/"+locale+"/what-we-do/programs"}>{filtered ? t.clear : t.programs}<ArrowRight /></Link>
        {!candidate && <Link className="vac-tool" href="/auth/login">{t.login}</Link>}
      </div>
    </div>}
    {pages > 1 && <nav className="vac-line vac-pagination" aria-label={copy.jobsLabel}>
      {page > 1 && <a href={link(page-1)}>{t.prev}</a>}<strong>{page} / {pages}</strong>
      {page < pages && <a href={link(page+1)}>{t.next}</a>}
    </nav>}
    {(alerts.available || alerts.enabled) && <aside className="vac-alert">
      <Toggle signedIn={!!candidate} locale={locale} callback={base} value={{kind:"alerts",enabled:!alerts.enabled,locale}} />
      <p>{t.alertHelp}</p>
    </aside>}
  </section>;
}
