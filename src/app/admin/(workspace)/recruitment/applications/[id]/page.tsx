import { storedProfile, keys, labels } from "@/features/recruitment/profile";
import { ArrowLeft, Download, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ApplicationReviewForm } from "@/components/recruitment/application-review-form";
import { AIScorePanel } from "@/components/recruitment/ai-score-panel";
import {
  ApplicationStatusBadge,
  applicationStatusLabel,
} from "@/components/recruitment/status-badge";
import { getRecruitmentApplication } from "@/features/recruitment/data";
import { jobIdSchema } from "@/features/recruitment/validation";
import { requireRecruitmentRead } from "@/lib/recruitment-auth";

export const metadata = { title: "Application review" };
export const instant = false;

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-TZ", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default async function RecruitmentApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const principal = await requireRecruitmentRead();
  const { id } = await params;
  const parsedId = jobIdSchema.safeParse(id);
  if (!parsedId.success) notFound();

  const application = await getRecruitmentApplication(
    principal.organizationId,
    parsedId.data
  );
  if (!application) notFound();
  const answers = application.answers;
  const details = answers && typeof answers === "object" && !Array.isArray(answers) ? answers : null;
  const profile = storedProfile.safeParse(details?.profile).data;
  const hasCertificate = typeof details?.certificateKey === "string";

  return (
    <div className="recruitment-page">
      <div className="recruitment-breadcrumbs">
        <Link href="/admin/recruitment/applications">
          <ArrowLeft aria-hidden="true" />
          Applications
        </Link>
        <span aria-hidden="true">/</span>
        <span>Candidate record</span>
      </div>
      <header className="recruitment-page-header recruitment-candidate-header">
        <div>
          <p className="recruitment-eyebrow">{application.job.title} ? {application.job.jobCode}</p>
          <h1>{application.candidateName}</h1>
          <div className="recruitment-candidate-contact">
            <a href={`mailto:${application.email}`}>
              <Mail aria-hidden="true" />{application.email}
            </a>
            {application.phone ? (
              <a href={`tel:${application.phone}`}>
                <Phone aria-hidden="true" />{application.phone}
              </a>
            ) : null}
          </div>
        </div>
        <ApplicationStatusBadge status={application.status} />
      </header>

      <div className="recruitment-detail-grid">
        <div className="recruitment-detail-main">
          <AIScorePanel
            gaps={application.aiGaps}
            recommendation={application.aiRecommendation}
            score={application.aiScore}
            screenedAt={application.aiScreenedAt}
            strengths={application.aiStrengths}
            summary={application.aiSummary}
          />

          <section aria-labelledby="application-answers" className="recruitment-panel">
            <div className="recruitment-panel-heading">
              <div>
                <p className="recruitment-eyebrow">CANDIDATE RESPONSE</p>
                <h2 id="application-answers">Application details</h2>
              </div>
            </div>
            <div className="recruitment-answer-list">
              {profile ? keys.filter(key => profile[key]).map(key => <div key={key}>
                <h3>{labels[key][0]}</h3>
                <p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{profile[key]}</p>
              </div>) : <>
              <div>
                <h3>Why are you interested in this role?</h3>
                <p>{answerText(application.answers, "interest")}</p>
              </div>
              <div>
                <h3>Relevant experience</h3>
                <p>{answerText(application.answers, "experience")}</p>
              </div>
              <div>
                <h3>Expected salary range</h3>
                <p>{answerText(application.answers, "salaryRange")}</p>
              </div></>}
              {application.attachments.map(file=><a key={file.id} href={`/admin/recruitment/applications/${application.id}/resume?extra=${file.id}`}>{file.name}</a>)}
              <a className="recruitment-button" href={"/admin/recruitment/communications?application="+application.id}>Candidate communications</a>
              {hasCertificate && <a className="recruitment-button recruitment-button-secondary"
                href={`/admin/recruitment/applications/${application.id}/resume?file=certificate`}>Download professional certifications</a>}
            </div>
          </section>

          <section aria-labelledby="application-letter" className="recruitment-panel">
            <div className="recruitment-panel-heading">
              <div>
                <p className="recruitment-eyebrow">CANDIDATE RESPONSE</p>
                <h2 id="application-letter">Cover letter</h2>
              </div>
            </div>
            <p className="recruitment-cover-letter">{application.coverLetter}</p>
          </section>
          {application.hrNotes ? (
            <section aria-labelledby="application-hr-notes" className="recruitment-panel">
              <p className="recruitment-eyebrow">INTERNAL REVIEW</p>
              <h2 id="application-hr-notes">HR notes</h2>
              <p className="recruitment-cover-letter">{application.hrNotes}</p>
            </section>
          ) : null}

          <section aria-labelledby="application-history" className="recruitment-panel">
            <div className="recruitment-panel-heading">
              <div>
                <p className="recruitment-eyebrow">AUDIT TRAIL</p>
                <h2 id="application-history">Application history</h2>
              </div>
            </div>
            {application.events.length ? (
              <ol className="recruitment-timeline">
                {application.events.map((event) => (
                  <li key={event.id}>
                    <span aria-hidden="true" />
                    <div>
                      <strong>
                        {event.fromStatus && event.fromStatus !== event.toStatus
                          ? `${applicationStatusLabel(event.fromStatus)} → ${applicationStatusLabel(event.toStatus)}`
                          : event.fromStatus
                            ? `Review updated · ${applicationStatusLabel(event.toStatus)}`
                            : "Application received"}
                      </strong>
                      <small>
                        {event.actor?.name ?? "Candidate"} · {formatDate(event.createdAt)}
                      </small>
                      {event.note ? <p>{event.note}</p> : null}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="recruitment-subtle">No activity has been recorded.</p>
            )}
          </section>
        </div>

        <aside className="recruitment-detail-aside">
          <section className="recruitment-panel">
            <p className="recruitment-eyebrow">APPLICATION</p>
            <h2>Submitted</h2>
            <p className="recruitment-subtle">{formatDate(application.submittedAt)}</p>
            <a
              className="recruitment-button recruitment-button-secondary recruitment-resume-link"
              href={`/admin/recruitment/applications/${application.id}/resume`}
            >
              <Download aria-hidden="true" />
              Download CV
            </a>
            <small className="recruitment-file-meta">
              {application.resumeFileName.split(".").pop()?.toUpperCase()} · {(application.resumeSizeBytes / 1024 / 1024).toFixed(1)} MB
            </small>
          </section>
          {principal.canManage ? (
            <section className="recruitment-panel">
              <p className="recruitment-eyebrow">REVIEW</p>
              <h2>Update stage</h2>
              <ApplicationReviewForm
                applicationId={application.id}
                currentStatus={application.status}
              />
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}

function answerText(answers: unknown, key: string) {
  if (typeof answers !== "object" || answers === null || Array.isArray(answers)) return "—";
  const value = (answers as Record<string, unknown>)[key];
  return typeof value === "string" && value.trim() ? value : "—";
}
