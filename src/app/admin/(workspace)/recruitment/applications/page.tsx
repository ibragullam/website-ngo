import { RecordsTable } from "@/components/ui/records-table";
import { ClipboardList, Search } from "lucide-react";
import Link from "next/link";

import { ApplicationStatusBadge } from "@/components/recruitment/status-badge";
import {
  getRecruitmentApplications,
  getRecruitmentJobs,
} from "@/features/recruitment/data";
import { applicationStatusValues } from "@/features/recruitment/validation";
import { jobIdSchema } from "@/features/recruitment/validation";
import { requireRecruitmentRead } from "@/lib/recruitment-auth";

export const metadata = { title: "Applications" };
export const instant = false;

const statusLabels = {
  APPLIED: "Applied",
  SCREENING: "AI screening",
  NEW: "New",
  IN_REVIEW: "In review",
  SHORTLISTED: "Shortlisted",
  INTERVIEW: "Interview",
  INTERVIEW_APPROVED: "Interview approved",
  INTERVIEW_REJECTED: "Interview declined",
  OFFER: "Offer",
  HIRED: "Hired",
  REJECTED: "Not selected",
  WITHDRAWN: "Withdrawn",
} as const;

function isApplicationStatus(value: string): value is (typeof applicationStatusValues)[number] {
  return applicationStatusValues.some((status) => status === value);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-TZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function RecruitmentApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string | string[];
    page?: string;
    q?: string | string[];
    jobId?: string | string[];
  }>;
}) {
  const principal = await requireRecruitmentRead();
  const params = await searchParams;
  const rawStatus = typeof params.status === "string" ? params.status : "";
  const status = isApplicationStatus(rawStatus) ? rawStatus : undefined;
  const rawJobId = typeof params.jobId === "string" ? params.jobId : "";
  const parsedJobId = rawJobId ? jobIdSchema.safeParse(rawJobId) : null;
  const jobId = parsedJobId?.success ? parsedJobId.data : undefined;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const page = typeof params.page === "string" && /^[1-9]\d{0,6}$/.test(params.page) ? Number(params.page) : 1;
  const filters = new URLSearchParams({
    ...(status ? { status } : {}), ...(jobId ? { jobId } : {}), ...(query ? { q: query } : {}),
  });
  const pageUrl = (n: number) => "/admin/recruitment/applications?" +
    new URLSearchParams({ ...Object.fromEntries(filters), page: String(n) });
  const pageSize = 50;
  const [rows, jobs] = await Promise.all([
    getRecruitmentApplications(principal.organizationId, status, query, jobId, page, pageSize),
    getRecruitmentJobs(principal.organizationId),
  ]);

  const applications = rows.slice(0, pageSize);
  return (
    <div className="recruitment-page">
      <header className="recruitment-page-header">
        <div>
          <p className="recruitment-eyebrow">CANDIDATE PIPELINE</p>
          <h1>Applications</h1>
          <p>Review submitted applications and record human-led decisions.</p>
        </div>
        <a className="recruitment-button recruitment-button-secondary" href={pageUrl(page)}>Refresh applications</a>
      </header>
      <section aria-label="Filter applications" className="recruitment-toolbar">
        <form action="/admin/recruitment/applications" className="recruitment-filter-form" method="get">
          <label className="recruitment-filter-search">
            <Search aria-hidden="true" />
            <span className="sr-only">Search candidates or roles</span>
            <input defaultValue={query} maxLength={100} name="q" placeholder="Search candidates or roles" />
          </label>
          <label>
            <span className="sr-only">Filter by application stage</span>
            <select defaultValue={status ?? ""} name="status">
              <option value="">All stages</option>
              {applicationStatusValues.map((value) => (
                <option key={value} value={value}>{statusLabels[value]}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter by job</span>
            <select defaultValue={jobId ?? ""} name="jobId">
              <option value="">All jobs</option>
              {jobs.map((job) => <option key={job.id} value={job.id}>{job.title} ? {job.jobCode}</option>)}
            </select>
          </label>
          <button className="recruitment-button recruitment-button-secondary" type="submit">
            Apply filters
          </button>
        </form>
        <span className="recruitment-result-count">
          {rows.length > pageSize || page > 1 ? "Page "+page+" ? " : ""}{applications.length} {applications.length === 1 ? "application" : "applications"}
        </span>
        <a className="recruitment-button recruitment-button-secondary" href={"/api/admin/applications/export?" + filters}>
          Export CSV
        </a>
      </section>

      <section aria-label="Applications" className="recruitment-panel recruitment-panel-flush">
        {applications.length ? (
          <div className="recruitment-table-wrap" tabIndex={0} role="region" aria-label="Scrollable records">
            <RecordsTable className="recruitment-table" columns={["Candidate","Role","AI score","Stage","Received","Open record"]}>
                {applications.map((application) => (
                  <tr key={application.id}>
                    <td>
                      <Link href={`/admin/recruitment/applications/${application.id}`}>
                        <strong>{application.candidateName}</strong>
                        <small>{application.email}</small>
                      </Link>
                    </td>
                    <td>{application.job.title} ? {application.job.jobCode}</td>
                    <td>{application.aiScore === null ? "—" : `${application.aiScore}/100`}</td>
                    <td><ApplicationStatusBadge status={application.status} /></td>
                    <td data-sort={application.submittedAt.toISOString()}>{formatDate(application.submittedAt)}</td>
                    <td>
                      <Link
                        aria-label={`Review application from ${application.candidateName}`}
                        className="recruitment-table-open"
                        href={`/admin/recruitment/applications/${application.id}`}
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </RecordsTable>
          </div>
        ) : (
          <div className="recruitment-empty">
            <ClipboardList aria-hidden="true" />
            <h2>No applications found</h2>
            <p>Try changing the search or stage filter. New submissions appear here.</p>
            <Link href="/admin/recruitment/applications">Clear filters</Link>
          </div>
        )}
      </section>
      {(page > 1 || rows.length > pageSize) && (
        <nav aria-label="Application pages" className="recruitment-toolbar">
          {page > 1 && <Link href={pageUrl(page - 1)}>Previous</Link>}
          <span aria-current="page">Page {page}</span>
          {rows.length > pageSize && <Link href={pageUrl(page + 1)}>Next</Link>}
        </nav>
      )}
    </div>
  );
}
