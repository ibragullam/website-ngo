import {z} from "zod";
import { hosted } from "@/config/runtime";
import "server-only";

import nodemailer from "recruitment-smtp";

import type { ScreeningResult } from "@/lib/ai-screener";

type NotifiableStatus =
  | "SHORTLISTED"
  | "INTERVIEW_APPROVED"
  | "INTERVIEW_REJECTED"
  | "HIRED"
  | "REJECTED";

function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function headerText(value: string) {
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, 200);
}

function getSiteUrl(pathname: string) {
  const baseUrl = new URL(requiredEnv("SITE_URL"));
  if (baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") {
    throw new Error("SITE_URL must use HTTP or HTTPS.");
  }
  return new URL(pathname, baseUrl);
}

function createTransporter() {
  if(!emailNotificationsEnabled()) throw Error("Delivery disabled");
  const port = Number(requiredEnv("SMTP_PORT"));
  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error("SMTP_PORT must be a valid port number.");
  }
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (Boolean(user) !== Boolean(pass)) {
    throw new Error("SMTP_USER and SMTP_PASS must both be set or both be empty.");
  }
  return nodemailer.createTransport({
    host: requiredEnv("SMTP_HOST"),
    port,
    connectionTimeout:10000, greetingTimeout:10000, socketTimeout:20000,
    secure: port === 465,
    requireTLS: hosted(process.env) && port !== 465,
    disableFileAccess: true,
    disableUrlAccess: true,
    ...(user && pass ? { auth: { user, pass } } : {}),
  });
}

export function emailNotificationsEnabled() {
  return process.env.NGO_DEMO !== "true" && process.env.APP_ENV!=="staging" && process.env.EMAIL_NOTIFICATIONS_ENABLED?.trim().toLowerCase() === "true";
}

function fromAddress() {
  return `${headerText(requiredEnv("SITE_NAME"))} <${z.email().parse(requiredEnv("FROM_EMAIL"))}>`;
}

export async function sendHRApprovalEmail({
  token,
  applicationId,
  candidateName,
  jobTitle,
  result,
}: {
  token: string;
  applicationId: string;
  candidateName: string;
  jobTitle: string;
  result: ScreeningResult;
}) {
  if (!emailNotificationsEnabled()) return false;

  const approveUrl = getSiteUrl(
    `/api/hr/action?${new URLSearchParams({ token, action: "approve" })}`
  );
  const rejectUrl = getSiteUrl(
    `/api/hr/action?${new URLSearchParams({ token, action: "reject" })}`
  );
  const applicationUrl = getSiteUrl(`/admin/recruitment/applications/${applicationId}`);
  const badgeColor = result.score >= 80 ? "#047857" : result.score >= 60 ? "#b45309" : "#b91c1c";
  const safeName = escapeHtml(candidateName);
  const safeJob = escapeHtml(jobTitle);
  const strengths = result.strengths.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const gaps = result.gaps.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  const summary = escapeHtml(result.summary);

  await createTransporter().sendMail({
    from: fromAddress(),
    to: z.email().parse(requiredEnv("HR_EMAIL")),
    subject: `[Action Required] Interview Approval: ${headerText(candidateName)} -> ${headerText(jobTitle)} (Score: ${result.score}/100)`,
    text: [
      `${headerText(candidateName)} - ${headerText(jobTitle)}`,
      `AI score: ${result.score}/100`,
      result.summary,
      `Strengths: ${result.strengths.join("; ") || "None listed"}`,
      `Gaps: ${result.gaps.join("; ") || "None listed"}`,
      `Approve: ${approveUrl}`,
      `Reject: ${rejectUrl}`,
      `View application: ${applicationUrl}`,
    ].join("\n\n"),
    html: `<main style="font-family:Arial,sans-serif;color:#172033;max-width:640px;margin:auto">
      <h1>Interview approval required</h1>
      <p><strong>${safeName}</strong> applied for <strong>${safeJob}</strong>.</p>
      <p style="display:inline-block;background:${badgeColor};color:#fff;padding:8px 12px;border-radius:20px">AI score: ${result.score}/100</p>
      <h2>Screening summary</h2><p>${summary}</p>
      <h2>Strengths</h2><ul>${strengths || "<li>None listed</li>"}</ul>
      <h2>Potential gaps</h2><ul>${gaps || "<li>None listed</li>"}</ul>
      <p><a href="${approveUrl}">Approve interview</a> · <a href="${rejectUrl}">Reject</a></p>
      <p><a href="${applicationUrl}">View full application</a></p>
    </main>`,
  });
  return true;
}

const statusMessages: Record<NotifiableStatus, { subject: string; body: string }> = {
  SHORTLISTED: {
    subject: "Your application has been shortlisted",
    body: "Your application has been shortlisted. Our team will be in touch with next steps.",
  },
  INTERVIEW_APPROVED: {
    subject: "Interview invitation",
    body: "We would like to invite you to an interview. Our team will contact you with the details.",
  },
  INTERVIEW_REJECTED: {
    subject: "Update on your application",
    body: "We are unable to proceed with an interview at this time. Thank you for your interest.",
  },
  HIRED: {
    subject: "Congratulations on your appointment",
    body: "Congratulations. Our team will contact you with the next steps.",
  },
  REJECTED: {
    subject: "Update on your application",
    body: "We will not be progressing your application for this role. Thank you for your interest.",
  },
};

export async function sendCandidateStatusEmail({
  candidateEmail,
  candidateName,
  jobTitle,
  status,
}: {
  candidateEmail: string;
  candidateName: string;
  jobTitle: string;
  status: NotifiableStatus;
}) {
  if (!emailNotificationsEnabled()) return false;

  const message = statusMessages[status];
  const safeName = escapeHtml(candidateName);
  const safeJob = escapeHtml(jobTitle);
  const safeBody = escapeHtml(message.body);

  await createTransporter().sendMail({
    from: fromAddress(),
    to: z.email().parse(candidateEmail),
    subject: `${message.subject}: ${headerText(jobTitle)}`,
    text: `Hello ${candidateName},\n\n${message.body}\n\nRole: ${jobTitle}`,
    html: `<main style="font-family:Arial,sans-serif;color:#172033;max-width:640px;margin:auto">
      <p>Hello ${safeName},</p><p>${safeBody}</p><p><strong>Role:</strong> ${safeJob}</p>
    </main>`,
  });
  return true;
}

export function jobAlertsAvailable() {
  return emailNotificationsEnabled() && !!process.env.JOB_ALERT_SECRET?.trim() &&
    process.env.JOB_ALERT_SECRET.trim().length >= 32 &&
    ["SITE_URL", "SITE_NAME", "FROM_EMAIL", "SMTP_HOST", "SMTP_PORT"].every(key => !!process.env[key]?.trim());
}

export async function sendVacancyEmail(email: string, locale: "en" | "sw" | "fr", content:
  { token: string } | { jobs: { title: string; slug: string; location: string }[] }
) {
  if (!jobAlertsAvailable()) throw new Error("Vacancy emails are not configured.");
  const confirm = "token" in content;
  const [verify, digest, manage] = {
    en: ["Confirm job alerts", "New vacancies", "Manage alerts"],
    sw: ["Thibitisha arifa za kazi", "Nafasi mpya", "Dhibiti arifa"],
    fr: ["Confirmer les alertes", "Nouvelles offres", "Gérer les alertes"],
  }[locale];
  const subject = confirm ? verify : digest;
  const text = confirm
    ? verify + "\n" + getSiteUrl("/api/candidate/alerts?token=" + encodeURIComponent(content.token))
    : content.jobs.map(job => job.title + " · " + job.location + "\n" +
        getSiteUrl("/" + locale + "/work-with-us/careers/" + job.slug)).join("\n\n") +
      "\n\n" + manage + " — " + getSiteUrl("/dashboard?lang=" + locale);
  await createTransporter().sendMail({ from: fromAddress(), to: z.email().parse(email), subject, text });
}

export async function sendPortalMail(to: string,subject: string,text: string) {
  const result = await createTransporter().sendMail({
    from:fromAddress(),to:z.email().parse(to),subject:headerText(subject),text,
    replyTo:process.env.RECRUITMENT_REPLY_TO ? z.email().parse(process.env.RECRUITMENT_REPLY_TO) : undefined,
  });
  if(result.rejected?.length) throw Error("SMTP rejection");
}
