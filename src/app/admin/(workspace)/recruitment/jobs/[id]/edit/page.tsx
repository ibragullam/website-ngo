import { notFound } from "next/navigation";
import Link from "next/link";

import { JobEditorForm } from "@/components/recruitment/job-editor-form";
import { prisma } from "@/lib/prisma";
import { requireRecruitmentManage } from "@/lib/recruitment-auth";
import { jobIdSchema } from "@/features/recruitment/validation";

export const metadata = { title: "Edit job posting" };
export const instant = false;

export default async function EditRecruitmentJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const principal = await requireRecruitmentManage();
  const { id } = await params;
  const parsedId = jobIdSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const job = await prisma.recruitmentJob.findFirst({
    where: {
      id: parsedId.data,
      organizationId: principal.organizationId,
      deletedAt: null,
    },
    select: {
      id: true,
      title: true,
      slug: true,
      department: true,
      location: true,
      salaryRange: true,
      employmentType: true,
      workplaceType: true,
      summary: true,
      description: true,
      responsibilities: true,
      requirements: true,
      closingAt: true,
      status: true,
    },
  });
  if (!job) notFound();

  return (
    <div className="recruitment-page">
      <div className="recruitment-breadcrumbs">
        <Link href="/admin/recruitment/jobs">Job postings</Link>
        <span aria-hidden="true">/</span>
        <span>Edit</span>
      </div>
      <header className="recruitment-page-header recruitment-page-header-compact">
        <div>
          <p className="recruitment-eyebrow">JOB SETUP</p>
          <h1>Edit posting</h1>
          <p>Update role details, visibility, or the application deadline.</p>
        </div>
      </header>
      <section className="recruitment-panel">
        <JobEditorForm
          values={{
            ...job,
            closingAt: job.closingAt?.toISOString().slice(0, 10) ?? "",
          }}
        />
      </section>
    </div>
  );
}
