import { RecordsTable } from "@/components/ui/records-table";
import { ArrowUpRight, BriefcaseBusiness, Plus } from "lucide-react";
import Link from "next/link";

import { JobStatusBadge } from "@/components/recruitment/status-badge";
import { getRecruitmentJobs } from "@/features/recruitment/data";
import { requireRecruitmentRead } from "@/lib/recruitment-auth";

export const metadata = { title: "Job postings" };
export const instant = false;

function formatDate(date: Date | null) {
  if (!date) return "No deadline";
  return new Intl.DateTimeFormat("en-TZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default async function RecruitmentJobsPage({searchParams}:{searchParams:Promise<{q?:string}>}) {
  const principal = await requireRecruitmentRead();
  const query=String((await searchParams).q||"").trim().toLowerCase();
  const jobs=(await getRecruitmentJobs(principal.organizationId)).filter(j=>j.title.toLowerCase().includes(query));

  return (
    <div className="recruitment-page">
      <header className="recruitment-page-header">
        <div>
          <p className="recruitment-eyebrow">TALENT ACQUISITION</p>
          <h1>Job postings</h1>
          <p>Create, publish, and manage opportunities across your organization.</p>
        </div>
        {principal.canManage ? (
          <Link className="recruitment-button recruitment-button-primary" href="/admin/recruitment/jobs/new">
            <Plus aria-hidden="true" />
            New posting
          </Link>
        ) : null}
      </header>

      <section aria-label="All job postings" className="recruitment-panel recruitment-panel-flush">
        {jobs.length ? (
          <div className="recruitment-table-wrap" tabIndex={0} role="region" aria-label="Scrollable records">
            <RecordsTable className="recruitment-table" columns={["Role","Location","Applicants","Deadline","Status","Actions"]}>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <strong>{job.title}</strong><br/><small>{job.jobCode}</small>
                      <small>{job.department} · {job.employmentType.replaceAll("_", " ")}</small>
                    </td>
                    <td>{job.location}</td>
                    <td>{job._count.applications}</td>
                    <td data-sort={job.closingAt?.toISOString()}>{formatDate(job.closingAt)}</td>
                    <td><JobStatusBadge status={job.status} /></td>
                    <td className="recruitment-table-actions">
                      {job.status === "PUBLISHED" ? (
                        <Link
                          aria-label={`View ${job.title} on the careers site`}
                          href={`/en/work-with-us/careers/${job.slug}`}
                          target="_blank"
                        >
                          <ArrowUpRight aria-hidden="true" />
                        </Link>
                      ) : null}
                      {principal.canManage ? (
                        <Link href={`/admin/recruitment/jobs/${job.id}/edit`}>
                          Edit
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </RecordsTable>
          </div>
        ) : (
          <div className="recruitment-empty">
            <BriefcaseBusiness aria-hidden="true" />
            <h2>No job postings yet</h2>
            <p>Create a posting to begin receiving applications.</p>
            {principal.canManage ? (
              <Link className="recruitment-button recruitment-button-primary" href="/admin/recruitment/jobs/new">
                <Plus aria-hidden="true" /> Create your first job
              </Link>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}
