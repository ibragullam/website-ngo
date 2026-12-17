import Link from "next/link";

import { JobEditorForm } from "@/components/recruitment/job-editor-form";
import { requireRecruitmentManage } from "@/lib/recruitment-auth";

export const metadata = { title: "Create a job posting" };
export const instant = false;

export default async function NewRecruitmentJobPage() {
  await requireRecruitmentManage();

  return (
    <div className="recruitment-page">
      <div className="recruitment-breadcrumbs">
        <Link href="/admin/recruitment/jobs">Job postings</Link>
        <span aria-hidden="true">/</span>
        <span>New posting</span>
      </div>
      <header className="recruitment-page-header recruitment-page-header-compact">
        <div>
          <p className="recruitment-eyebrow">JOB SETUP</p>
          <h1>Create a job posting</h1>
          <p>Write a clear role description and choose when to publish it.</p>
        </div>
      </header>
      <section className="recruitment-panel">
        <JobEditorForm />
      </section>
    </div>
  );
}
