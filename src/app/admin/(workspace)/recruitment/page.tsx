import { RecordsTable } from "@/components/ui/records-table";
import { ArrowRight, BriefcaseBusiness, ClipboardList, FileEdit } from "lucide-react";
import Link from "next/link";

import { ApplicationStatusBadge } from "@/components/recruitment/status-badge";
import { getRecruitmentDashboard } from "@/features/recruitment/data";
import { requireRecruitmentRead } from "@/lib/recruitment-auth";

export const metadata = { title: "Recruitment overview" };
export const instant = false;

const pipeline = [
  ["NEW", "New"],
  ["SCREENING", "AI screening"],
  ["IN_REVIEW", "In review"],
  ["SHORTLISTED", "Shortlisted"],
  ["INTERVIEW_APPROVED", "Interview approved"],
  ["HIRED", "Hired"],
] as const;

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-TZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function RecruitmentOverviewPage() {
  const principal = await requireRecruitmentRead();
  const dashboard = await getRecruitmentDashboard(principal.organizationId);

  return (
    <div className="recruitment-page">
      <header className="recruitment-page-header">
        <div>
          <p className="recruitment-eyebrow">OVERVIEW</p>
          <h1>Hiring at a glance</h1>
          <p>Manage vacancies and use AI screening to support staff-led reviews.</p>
        </div>
        {principal.canManage ? (
          <Link className="recruitment-button recruitment-button-primary" href="/admin/recruitment/jobs/new">
            <BriefcaseBusiness aria-hidden="true" />
            Create a job
          </Link>
        ) : null}
      </header>

      <section aria-label="Recruitment metrics" className="recruitment-stat-grid">
        <article className="recruitment-stat-card">
          <span className="recruitment-stat-icon recruitment-stat-glass-blue">
            <BriefcaseBusiness aria-hidden="true" />
          </span>
          <p>Total jobs</p>
          <strong>{dashboard.totalJobs}</strong>
          <small>{dashboard.openJobs} published and accepting applications</small>
        </article>
        <article className="recruitment-stat-card">
          <span className="recruitment-stat-icon recruitment-stat-blue">
            <ClipboardList aria-hidden="true" />
          </span>
          <p>Applications</p>
          <strong>{dashboard.totalApplications}</strong>
          <small>All submissions received</small>
        </article>
        <article className="recruitment-stat-card">
          <span className="recruitment-stat-icon recruitment-stat-red">
            <FileEdit aria-hidden="true" />
          </span>
          <p>Pending review</p>
          <strong>{dashboard.pendingReview}</strong>
          <small>AI screening or staff review</small>
        </article>
        <article className="recruitment-stat-card">
          <span className="recruitment-stat-icon recruitment-stat-glass-blue">
            <ClipboardList aria-hidden="true" />
          </span>
          <p>Shortlisted</p>
          <strong>{dashboard.shortlisted}</strong>
          <small>Awaiting an HR decision</small>
        </article>
        <article className="recruitment-stat-card">
          <span className="recruitment-stat-icon recruitment-stat-blue">
            <BriefcaseBusiness aria-hidden="true" />
          </span>
          <p>Hired</p>
          <strong>{dashboard.hired}</strong>
          <small>Successful appointments</small>
        </article>
      </section>

      <section aria-labelledby="pipeline-heading" className="recruitment-panel">
        <div className="recruitment-panel-heading">
          <div>
            <p className="recruitment-eyebrow">CANDIDATE PIPELINE</p>
            <h2 id="pipeline-heading">Applications by stage</h2>
          </div>
          <Link href="/admin/recruitment/applications">
            View pipeline <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="recruitment-pipeline">
          {pipeline.map(([status, label]) => (
            <Link
              className="recruitment-pipeline-stage"
              href={`/admin/recruitment/applications?status=${status}`}
              key={status}
            >
              <span>{label}</span>
              <strong>{dashboard.byStatus[status] ?? 0}</strong>
              <progress aria-label={label} max={dashboard.totalApplications || 1} value={dashboard.byStatus[status] ?? 0}/>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="recent-applications-heading" className="recruitment-panel">
        <div className="recruitment-panel-heading">
          <div>
            <p className="recruitment-eyebrow">LATEST ACTIVITY</p>
            <h2 id="recent-applications-heading">Recent applications</h2>
          </div>
          <Link href="/admin/recruitment/applications">
            All applications <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        {dashboard.recentApplications.length ? (
          <div className="recruitment-table-wrap" tabIndex={0} role="region" aria-label="Scrollable records">
            <RecordsTable className="recruitment-table" columns={["Candidate","Position","AI score","Stage","Received"]}>
                {dashboard.recentApplications.map((application) => (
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
                  </tr>
                ))}
              </RecordsTable>
          </div>
        ) : (
          <div className="recruitment-empty">
            <ClipboardList aria-hidden="true" />
            <h3>No applications yet</h3>
            <p>Applications will appear here when candidates apply to a published role.</p>
          </div>
        )}
      </section>
    </div>
  );
}
