import Link from "next/link";
import { requireRecruitmentManage } from "@/lib/recruitment-auth";
import { prisma } from "@/lib/prisma";
import { emailNotificationsEnabled } from "@/lib/mailer";
import {
  dateTime,
  noticeTitles,
  standard,
  type Kind,
} from "@/features/portal/templates";
import { communicate } from "./actions";
import { Preview } from "./preview";
export const instant = false;
const base = "/admin/recruitment/communications";
export default async function Communications({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const { organizationId, userId } = await requireRecruitmentManage();
  const q = await searchParams;
  const kind = Object.hasOwn(noticeTitles, q.kind)
    ? (q.kind as Kind)
    : "acknowledgment";
  const view = q.view ?? "messages";
  const [rows, history, custom, updates] = await Promise.all([
    prisma.recruitmentApplication.findMany({
      where: {
        organizationId,
        candidateId: { not: null },
        ...(q.search
          ? {
              OR: [
                { candidateName: { contains: q.search, mode: "insensitive" } },
                {
                  job: { jobCode: { contains: q.search, mode: "insensitive" } },
                },
              ],
            }
          : {}),
      },
      orderBy: { submittedAt: "desc" },
      take: 200,
      select: {
        id: true,
        candidateName: true,
        publicStage: true,
        job: { select: { jobCode: true, title: true } },
        interview: true,
      },
    }),
    prisma.candidateMessage.findMany({
      where: {
        application: { organizationId },
        ...(view === "scheduled"
          ? { visibleAt: { gt: new Date() }, cancelled: false }
          : view === "queue"
            ? { delivery: { in: ["Queued", "Sending"] } }
            : view === "failed"
              ? { delivery: { in: ["Unknown", "Failed"] } }
              : {}),
      },
      take: 150,
      orderBy: { createdAt: "desc" },
      include: {
        deliveryHistory: true,
        application: { select: { candidateName: true } },
      },
    }),
    prisma.portalTemplate.findUnique({
      where: { organizationId_kind: { organizationId, kind } },
    }),
    prisma.notification.findMany({
      where: { organizationId, userId, title: "Candidate response" },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);
  const template = custom ?? standard(kind);
  const choices = rows.map((a) => (
    <option key={a.id} value={a.id}>
      {a.candidateName} · {a.job.jobCode} · {a.publicStage}
    </option>
  ));
  const approve = (
    <label>
      <input type="checkbox" name="approve" required /> I have reviewed the
      recipients and approve this action.
    </label>
  );
  const button = "recruitment-button recruitment-button-primary";
  return (
    <div className="recruitment-page portal-admin">
      <header>
        <p className="recruitment-eyebrow">Recruitment management</p>
        <h1>Communications</h1>
        <p>
          Candidate inbox enabled · External email{" "}
          {emailNotificationsEnabled() ? "enabled" : "disabled"} · All times in
          Tanzania
        </p>
      </header>
      <nav>
        {Object.entries({
          messages: "Candidate messages",
          send: "Send & bulk communications",
          interviews: "Interviews",
          templates: "Templates & settings",
          scheduled: "Scheduled",
          queue: "Delivery queue",
          failed: "Failed deliveries",
          history: "History",
        }).map(([v, l]) => (
          <Link key={v} href={base + "?view=" + v}>
            {l}
          </Link>
        ))}
      </nav>
      {q.saved && <p role="status">Saved successfully.</p>}
      {q.failed && (
        <p role="alert">
          No changes saved. Check the recipients, dates, approval, template
          values and application stages. Duplicate notices are blocked.
        </p>
      )}
      {["send", "interviews", "messages"].includes(view) && (
        <>
          <form className="recruitment-panel">
            <input type="hidden" name="view" value={view} />
            <label>
              Filter by name or job code
              <input name="search" defaultValue={q.search} />
            </label>
            <button className={button}>Search</button>
          </form>
          {updates.length > 0 && (
            <section className="recruitment-panel">
              <h2>Recent candidate responses</h2>
              {updates.map((u) => (
                <Link
                  key={u.id}
                  href={
                    "/admin/recruitment/applications/" + u.body.split(" | ")[1]
                  }
                >
                  {u.body} - {dateTime(u.createdAt)}
                </Link>
              ))}
            </section>
          )}
          <section className="recruitment-panel">
            <h2>Applicant preview</h2>
            {rows.slice(0, 200).map((a) => (
              <p key={a.id}>
                <Link href={base + "?view=interviews&application=" + a.id}>
                  {a.candidateName} · {a.job.title} · {a.job.jobCode}
                </Link>{" "}
                · {a.publicStage}
                {a.interview && (
                  <strong>
                    {" "}
                    · {dateTime(a.interview.startsAt)} · {a.interview.response}
                  </strong>
                )}
              </p>
            ))}
          </section>
          <form action={communicate} className="recruitment-panel">
            <h2>Approve a decision or send a notice</h2>
            <label>
              Recipients · select up to 50
              <select
                required
                multiple
                size={6}
                name="recipient"
                defaultValue={q.application ? [q.application] : []}
              >
                {choices}
              </select>
            </label>
            <label>
              Message category
              <select name="kind">
                <option value="update">Recruitment update</option>
                <option value="documents">Request documents</option>
              </select>
            </label>
            <label>
              Details for a custom notice
              <textarea name="details" maxLength={3000} />
            </label>
            <label>
              Optional attachment for custom notices
              <input
                type="file"
                name="attachment"
                accept=".pdf,.doc,.docx,.rtf,.odt"
              />
            </label>
            <label>
              Schedule custom notice (EAT)
              <input name="at" type="datetime-local" />
            </label>
            <label>
              <input type="checkbox" name="portalOnly" /> Send custom notice in
              portal only
            </label>
            {approve}
            <button className={button} name="action" value="send">
              Send or schedule notice
            </button>
            <p>
              Decisions use the approved templates and take effect immediately.
              They ignore custom notice fields.
            </p>
            <div>
              {Object.entries({
                SHORTLISTED: "Shortlist",
                COMPLETED: "Mark interview completed",
                HIRED: "Select candidate",
                REJECTED: "Reject",
                CANCELLED: "Cancel recruitment for recipients",
              }).map(([v, l]) => (
                <button
                  key={v}
                  className="recruitment-button recruitment-button-secondary"
                  name="action"
                  value={v}
                >
                  {l}
                </button>
              ))}
            </div>
          </form>
          <form action={communicate} className="recruitment-panel">
            <h2>Schedule or reschedule an interview</h2>
            <label>
              Shortlisted candidate
              <select name="recipient" required defaultValue={q.application??""}>
                {rows
                  .filter((a) =>
                    ["Shortlisted", "Interview scheduled"].includes(
                      a.publicStage,
                    ),
                  )
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.candidateName} · {a.job.jobCode}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Start in Tanzania
              <input type="datetime-local" name="at" required />
            </label>
            <label>
              Duration in minutes
              <input
                type="number"
                name="duration"
                min="10"
                max="480"
                required
              />
            </label>
            <label>
              Format
              <select name="format">
                <option>In person</option>
                <option>Online</option>
                <option>Phone</option>
              </select>
            </label>
            <label>
              Location, telephone instructions or HTTPS link
              <input name="venue" required />
            </label>
            <label>
              Instructions
              <textarea name="instructions" required />
            </label>
            <label>
              <input type="checkbox" name="allow" /> Allow rescheduling requests
            </label>
            {approve}
            <button className={button} name="action" value="schedule">
              Approve invitation
            </button>
          </form>
        </>
      )}
      {view === "templates" && (
        <section className="recruitment-panel">
          <nav>
            {Object.entries(noticeTitles).map(([k, l]) => (
              <Link href={base + "?view=templates&kind=" + k} key={k}>
                {l}
              </Link>
            ))}
          </nav>
          <form action={communicate} key={kind}>
            <h2>{noticeTitles[kind]}</h2>
            <input type="hidden" name="kind" value={kind} />
            <Preview subject={template.subject} body={template.body} />
            <label>
              <input
                type="checkbox"
                name="email"
                defaultChecked={template.email}
              />{" "}
              Also queue email when enabled and requested
            </label>
            <button className={button} name="action" value="template">
              Save template
            </button>
          </form>
        </section>
      )}
      <section className="recruitment-panel">
        <h2>Communication history</h2>
        <p>SMTP acceptance does not confirm inbox delivery.</p>
        {view === "queue" && (
          <form action={communicate}>
            <button className={button} name="action" value="dispatch">
              Process due email
            </button>
          </form>
        )}
        {!history.length && <p>No matching messages.</p>}
        {history.map((m) => (
          <details key={m.id}>
            <summary>
              {m.application.candidateName} · {m.subject} ·{" "}
              {dateTime(m.visibleAt)} · {m.delivery}
            </summary>
            <p style={{ whiteSpace: "pre-wrap" }}>{m.body}</p>
            <p>
              Approved by {m.actorId ?? "system event"} ·{" "}
              {dateTime(m.createdAt)}
            </p>
            {m.deliveryHistory.map((h) => (
              <p key={h.id}>
                {dateTime(h.createdAt)} · {h.outcome}
              </p>
            ))}
            {m.delivery === "Failed" && (
              <form action={communicate}>
                <input type="hidden" name="id" value={m.id} />
                <button className={button} name="action" value="retry">
                  Retry failed email
                </button>
              </form>
            )}
          </details>
        ))}
      </section>
    </div>
  );
}
