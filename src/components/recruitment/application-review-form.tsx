"use client";

import { useActionState } from "react";

import {
  applicationStatusValues,
} from "@/features/recruitment/validation";
import {
  updateRecruitmentApplicationStatus,
  type ApplicationActionState,
} from "@/features/recruitment/actions";

const initialState: ApplicationActionState = { error: null };

const labels: Record<(typeof applicationStatusValues)[number], string> = {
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

export function ApplicationReviewForm({
  applicationId,
  currentStatus,
}: {
  applicationId: string;
  currentStatus: (typeof applicationStatusValues)[number];
}) {
  const [state, action, pending] = useActionState(
    updateRecruitmentApplicationStatus,
    initialState
  );

  return (
    <form action={action} className="recruitment-review-form">
      <input name="applicationId" type="hidden" value={applicationId} />
      <label>
        Stage
        <select defaultValue={currentStatus} name="status">
          {applicationStatusValues.map((status) => (
            <option key={status} value={status}>{labels[status]}</option>
          ))}
        </select>
      </label>
      <label>
        Internal note
        <textarea
          maxLength={2_000}
          name="note"
          placeholder="Add a note for the recruitment team"
          rows={4}
        />
      </label>
      <p>Saving a new shortlist, selection, rejection or withdrawal publishes a notice to the applicant. Schedule interviews in Communications.</p>
      {state.error ? (
        <p aria-live="polite" className="recruitment-form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.warning ? (
        <p aria-live="polite" className="recruitment-form-warning" role="status">
          {state.warning}
        </p>
      ) : null}
      <button className="recruitment-button recruitment-button-primary" disabled={pending} type="submit">
        {pending ? "Saving…" : "Update application"}
      </button>
    </form>
  );
}
