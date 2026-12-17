"use client";

import { useActionState } from "react";
import Link from "next/link";

import {
  employmentTypeValues,
  jobStatusValues,
  workplaceTypeValues,
} from "@/features/recruitment/validation";
import {
  saveRecruitmentJob,
  type JobActionState,
} from "@/features/recruitment/actions";

type JobEditorValues = {
  id?: string;
  title?: string;
  slug?: string;
  department?: string;
  location?: string;
  salaryRange?: string | null;
  employmentType?: (typeof employmentTypeValues)[number];
  workplaceType?: (typeof workplaceTypeValues)[number];
  summary?: string;
  description?: string;
  responsibilities?: string;
  requirements?: string;
  closingAt?: string;
  status?: (typeof jobStatusValues)[number];
};

const initialState: JobActionState = { error: null };

function optionLabel(value: string) {
  return value
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ");
}

export function JobEditorForm({ values = {} }: { values?: JobEditorValues }) {
  const [state, action, pending] = useActionState(saveRecruitmentJob, initialState);

  return (
    <form action={action} className="recruitment-form">
      {values.id ? <input name="id" type="hidden" value={values.id} /> : null}
      <div className="recruitment-form-grid">
        <label>
          Job title
          <input defaultValue={values.title} maxLength={120} name="title" required />
        </label>
        <label>
          Department
          <input defaultValue={values.department} maxLength={100} name="department" required />
        </label>
        <label>
          Location
          <input defaultValue={values.location} maxLength={120} name="location" required />
        </label>
        <label>
          Salary range (optional)
          <input defaultValue={values.salaryRange ?? ""} maxLength={100} name="salaryRange" />
        </label>
        <label>
          URL slug
          <input
            defaultValue={values.slug}
            maxLength={140}
            name="slug"
            placeholder="Generated from the job title"
          />
        </label>
        <label>
          Employment type
          <select defaultValue={values.employmentType ?? "FULL_TIME"} name="employmentType">
            {employmentTypeValues.map((value) => (
              <option key={value} value={value}>{optionLabel(value)}</option>
            ))}
          </select>
        </label>
        <label>
          Workplace
          <select defaultValue={values.workplaceType ?? "ON_SITE"} name="workplaceType">
            {workplaceTypeValues.map((value) => (
              <option key={value} value={value}>{optionLabel(value)}</option>
            ))}
          </select>
        </label>
        <label className="recruitment-form-wide">
          Short summary
          <textarea
            defaultValue={values.summary}
            maxLength={280}
            minLength={20}
            name="summary"
            required
            rows={3}
          />
          <small>20–280 characters</small>
        </label>
        <label className="recruitment-form-wide">
          Role description
          <textarea
            defaultValue={values.description}
            maxLength={12_000}
            minLength={40}
            name="description"
            required
            rows={7}
          />
        </label>
        <label className="recruitment-form-wide">
          Responsibilities
          <textarea
            defaultValue={values.responsibilities}
            maxLength={8_000}
            minLength={20}
            name="responsibilities"
            required
            rows={6}
          />
        </label>
        <label className="recruitment-form-wide">
          Requirements
          <textarea
            defaultValue={values.requirements}
            maxLength={8_000}
            minLength={20}
            name="requirements"
            required
            rows={6}
          />
        </label>
        <label>
          Application deadline
          <input
            defaultValue={values.closingAt}
            min={new Date().toISOString().slice(0, 10)}
            name="closingAt"
            type="date"
          />
        </label>
        <label>
          Posting status
          <select defaultValue={values.status ?? "DRAFT"} name="status">
            {jobStatusValues.map((value) => (
              <option key={value} value={value}>{optionLabel(value)}</option>
            ))}
          </select>
        </label>
      </div>
      {state.error ? (
        <p aria-live="polite" className="recruitment-form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <div className="recruitment-form-actions">
        <Link className="recruitment-button recruitment-button-quiet" href="/admin/recruitment/jobs">
          Cancel
        </Link>
        <button className="recruitment-button recruitment-button-primary" disabled={pending} type="submit">
          {pending ? "Saving…" : values.id ? "Save changes" : "Create job posting"}
        </button>
      </div>
    </form>
  );
}
