export const company = "Hand in Hand Eastern Africa Tanzania";
export const contact = "info@handinhandea.or.tz";
export const zone = "Africa/Dar_es_Salaam";
export const day = (d: Date) =>
  d.toLocaleDateString("en-GB", { timeZone: zone, dateStyle: "medium" });
export const clock = (d: Date) =>
  d.toLocaleTimeString("en-GB", { timeZone: zone, timeStyle: "short" }) +
  " EAT";
export const reference = (id: string) => id.toUpperCase();
export const dateTime = (d: Date) => day(d) + " · " + clock(d);
export const terminal = [
  "Withdrawn",
  "Not shortlisted",
  "Unsuccessful after interview",
  "Selected",
  "Recruitment cancelled",
];
export const eligible = ["Received", "Under review", "Shortlisted"];
export const noticeTitles = {
  acknowledgment: "Application received",
  shortlist: "Shortlisted",
  rejection: "Application outcome",
  interviewRejection: "Interview outcome",
  invitation: "Interview invitation",
  reminder: "Interview reminder",
  reschedule: "Interview rescheduled",
  selected: "Selection notification",
  documents: "Document request",
  withdrawal: "Withdrawal confirmed",
  cancellation: "Recruitment cancelled",
  update: "Recruitment update",
};
export type Kind = keyof typeof noticeTitles;
const schedule =
  "Your interview for [Job Position] is scheduled for [Interview Date] at [Interview Time].\n[Interview Location]\n[Interview Instructions]\nPlease respond in the portal.";
const wording: Record<Kind, string> = {
  acknowledgment:
    "Thank you for applying for [Job Position]. We received your application on [Application Date]. You can track its progress in your candidate portal.",
  shortlist:
    "We are pleased to inform you that you have been shortlisted for [Job Position]. We will contact you about the next steps.",
  rejection:
    "Thank you for your interest in [Job Position]. After careful consideration, we regret to inform you that your application was not shortlisted. We appreciate your time and welcome future applications.",
  interviewRejection:
    "Thank you for interviewing for [Job Position]. We regret that we will not be proceeding with your application. We appreciate your time and wish you success in your search.",
  invitation: schedule,
  reminder: "This is a reminder. " + schedule,
  reschedule: "Please note the change to your interview. " + schedule,
  selected:
    "We are pleased to inform you that you have been selected for [Job Position]. Our recruitment team will contact you about the next steps.",
  documents:
    "Please provide the following documents for [Job Position] through the candidate portal.\n[Details]",
  withdrawal:
    "We confirm that your application for [Job Position] has been withdrawn.",
  cancellation:
    "Recruitment for [Job Position] has been cancelled. Thank you for your interest and the time you spent applying.",
  update: "[Details]",
};
export function standard(kind: Kind) {
  return {
    subject: noticeTitles[kind] + " · [Job Position]",
    body:
      "Dear [Applicant Name],\n\n" +
      wording[kind] +
      "\n\nJob reference · [Job Reference]\nApplication reference · [Application Reference]\n[Candidate Portal Link]\n\nRecruitment team\n[Company Name]\n[Company Email Address]",
    email: true,
  };
}
export function render(text: string, vars: Record<string, string>) {
  return text.replace(/\[([^\[\]\n]+)\]/g, (_, key: string) => {
    if (!Object.hasOwn(vars, key) || !vars[key]?.trim())
      throw Error("Missing template variable");
    return vars[key];
  });
}
export const values = [
  "Applicant Name",
  "Job Position",
  "Job Reference",
  "Application Reference",
  "Application Date",
  "Company Name",
  "Company Email Address",
  "Candidate Portal Link",
  "Interview Date",
  "Interview Time",
  "Interview Location",
  "Interview Link",
  "Interview Instructions",
  "Details",
];
export const publicDecisions: Record<string, [string, Kind | null]> = {
  IN_REVIEW: ["Under review", null],
  SHORTLISTED: ["Shortlisted", "shortlist"],
  REJECTED: ["Not shortlisted", "rejection"],
  INTERVIEW_REJECTED: ["Unsuccessful after interview", "interviewRejection"],
  HIRED: ["Selected", "selected"],
  WITHDRAWN: ["Withdrawn", "withdrawal"],
};
export function transition(from: string, to: string) {
  if (from === to) return true;
  if (terminal.includes(from)) return false;
  if (to === "Recruitment cancelled") return true;
  if (to === "Withdrawn") return eligible.includes(from);
  if (to === "Under review") return from === "Received";
  if (to === "Shortlisted") return ["Received", "Under review"].includes(from);
  if (to === "Interview scheduled") return from === "Shortlisted";
  if (to === "Interview completed") return from === "Interview scheduled";
  if (to === "Not shortlisted") return eligible.includes(from);
  if (to === "Unsuccessful after interview")
    return from === "Interview completed";
  return (
    to === "Selected" && ["Shortlisted", "Interview completed"].includes(from)
  );
}
