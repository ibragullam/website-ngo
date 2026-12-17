import type {
  RecruitmentApplicationStatus,
  RecruitmentJobStatus,
} from "@/generated/prisma/client";

const applicationStatusLabels: Record<RecruitmentApplicationStatus, string> = {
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
};

const jobStatusLabels: Record<RecruitmentJobStatus, string> = {
  DRAFT: "Draft",
  PUBLISHED: "Published",
  CLOSED: "Closed",
  ARCHIVED: "Archived",
};

export function ApplicationStatusBadge({
  status,
}: {
  status: RecruitmentApplicationStatus;
}) {
  return (
    <span className={`recruitment-status recruitment-status-${status.toLowerCase()}`}>
      <span aria-hidden="true" />
      {applicationStatusLabels[status]}
    </span>
  );
}

export function JobStatusBadge({ status }: { status: RecruitmentJobStatus }) {
  return (
    <span className={`recruitment-status recruitment-status-${status.toLowerCase()}`}>
      <span aria-hidden="true" />
      {jobStatusLabels[status]}
    </span>
  );
}

export function applicationStatusLabel(status: RecruitmentApplicationStatus) {
  return applicationStatusLabels[status];
}
