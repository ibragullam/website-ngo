import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { z } from "zod";
import {
  Files,
  CalendarDays,
  Mail,
  Star,
  Clock3,
  ArrowUpRight,
  Download,
  CheckCircle2,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireCandidate } from "@/lib/candidate-auth";
import { activeJobs } from "@/features/recruitment/data";
import { owned, visible } from "@/features/portal/service";
import {
  clock,
  contact,
  dateTime,
  day,
  eligible,
  noticeTitles,
  reference,
  zone,
  type Kind,
} from "@/features/portal/templates";
import {
  blankProfile,
  dates,
  keys,
  labels,
  limit,
  multiline,
} from "@/features/recruitment/profile";
import { emailNotificationsEnabled } from "@/lib/mailer";
import { candidateAction, recover } from "../actions";
import { Shell } from "../shell";
import { Toggle } from "@/components/recruitment/career-tools";

export const instant = false;
const base = "/candidate/";
const jobs = "/en/work-with-us/careers";
const file = (id: string, kind: string) =>
  "/api/candidate/files/" + id + "?kind=" + kind;
function badge(stage: string) {
  const tone = ["Selected", "Confirmed", "Shortlisted"].includes(stage)
    ? "green"
    : stage === "Under review" || stage === "Pending"
      ? "amber"
      : ["Received", "Interview scheduled"].includes(stage)
        ? "blue"
        : "gray";
  return <span className={"cp-pill " + tone}>{stage}</span>;
}

export default async function Portal({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await connection();
  const { path = [] } = await params;
  const [section = "dashboard", id] = path;
  const q = await searchParams;
  if (section === "login" || section === "register")
    redirect("/auth/" + section + "?callbackUrl=/candidate/dashboard");
  if (section === "recover")
    return (
      <main className="cp cp-recover">
        <form action={recover} className="cp-panel">
          <h1>Reset your password</h1>
          {q.sent ? (
            <p>
              If your address is registered, check your inbox for a private
              reset link.
            </p>
          ) : q.error ? (
            <p>
              This link is invalid or expired.{" "}
              <Link href="/candidate/recover">Start again</Link>
            </p>
          ) : q.token ? (
            <>
              <input type="hidden" name="token" value={q.token} />
              <label>
                New password
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={72}
                  required
                />
              </label>
              <button>Save password</button>
            </>
          ) : emailNotificationsEnabled() ? (
            <>
              <label>
                Account email
                <input type="email" name="email" required />
              </label>
              <button>Request reset link</button>
            </>
          ) : (
            <p>
              Email recovery is offline. Contact{" "}
              <a href={"mailto:" + contact}>{contact}</a> for help verifying
              your identity.
            </p>
          )}
          <Link href="/auth/login">Back to sign in</Link>
        </form>
      </main>
    );
  if (section === "demo")
    return (
      <main className="cp cp-recover">
        <div className="cp-panel">
          <b>Fictional preview · No messages are sent</b>
          <h1>Welcome, Amina Demo</h1>
          <p>4 applications / 2 unread messages / 1 upcoming interview</p>
          <p>Community facilitator · Example profile · CV.pdf · Degree.pdf</p>
          {[
            "Field officer · Received · Unread acknowledgment",
            "Programme lead · Shortlisted · Unread invitation",
            "Trainer · Not shortlisted · Application outcome",
            "Coordinator · Interview scheduled · 15 February 2030, 10:00 EAT",
          ].map((x) => (
            <p key={x}>{x}</p>
          ))}
          <h2>Example inbox</h2>
          <details><summary>Unread / Field officer / Application received</summary>Dear Amina, thank you for applying for Field officer. We received your application and will share updates here.</details>
          <details><summary>Programme lead / Shortlisted</summary>Dear Amina, you have been shortlisted for Programme lead. We will contact you about next steps.</details>
          <details><summary>Trainer / Application outcome</summary>Dear Amina, your application was not shortlisted this time. Thank you for your interest.</details>
          <details><summary>Unread / Coordinator / Interview invitation</summary>15 February 2030 at 10:00 EAT. Example meeting room. No attendance is requested.</details>
        </div>
      </main>
    );
  const titles: Record<string, string> = {
    dashboard: "Dashboard",
    inbox: "Inbox",
    applications: "My applications",
    interviews: "Interviews",
    "saved-jobs": "Saved jobs",
    documents: "My documents",
    profile: "My profile",
    settings: "Settings",
    help: "Help & support",
  };
  if (
    !Object.hasOwn(titles, section) ||
    path.length > 2 ||
    (id &&
      (!["applications", "inbox"].includes(section) || !z.uuid().safeParse(id)))
  )
    notFound();
  const c = await requireCandidate(base + path.join("/"));
  const candidateId = c.id;
  const where = owned(c.id);
  const [account, apps, messages, saved] = await Promise.all([
    prisma.candidate.findUniqueOrThrow({
      where: { id: c.id },
      select: {
        profile: true,
        notifyEmail: true,
        documents: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.recruitmentApplication.findMany({
      where,
      orderBy: { submittedAt: "desc" },
      select: {
        id: true,
        submittedAt: true,
        publicStage: true,
        resumeFileName: true,
        answers: true,
        attachments: { select: { name: true, id: true } },
        job: {
          select: { title: true, jobCode: true, closingAt: true, id: true },
        },
        interview: true,
      },
    }),
    prisma.candidateMessage.findMany({
      where: { application: where, ...visible() },
      orderBy: { visibleAt: "desc" },
      select: {
        id: true,
        subject: true,
        body: true,
        category: true,
        visibleAt: true,
        readAt: true,
        archived: true,
        applicationId: true,
        attachmentKey: true,
      },
    }),
    prisma.candidateJobItem.findMany({
      where: {
        candidateId,
        job: { ...activeJobs(), applications: { none: { candidateId } } },
      },
      include: { job: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);
  const p = account.profile as Record<string, string>;
  const names = c.fullName.split(" ");
  const details = {
    ...blankProfile,
    firstName: names[0],
    lastName: names.length > 1 ? names.at(-1)! : "",
    phone: c.phone || "",
    ...((p.details as unknown as Partial<typeof blankProfile>) ?? {}),
    email: c.email,
  };
  const complete = Math.round(
    ([
      details.firstName,
      details.lastName,
      details.phone,
      details.address,
      details.education,
      p.skills,
      p.preference,
      account.documents.some((d) => d.kind === "CV"),
    ].filter(Boolean).length /
      8) *
      100,
  );
  const unread = messages.filter((m) => !m.archived && !m.readAt).length;
  const upcoming = apps
    .filter(
      (a) =>
        a.interview &&
        a.publicStage === "Interview scheduled" &&
        a.interview.startsAt > new Date() &&
        a.interview.response !== "Declined",
    )
    .sort(
      (a, b) =>
        a.interview!.startsAt.getTime() - b.interview!.startsAt.getTime(),
    );
  const app = apps.find((a) => a.id === id);
  const message = messages.find((m) => m.id === id);
  if (id && !(section === "applications" ? app : message)) notFound();
  const suggestions =
    section === "dashboard"
      ? await prisma.recruitmentJob.findMany({
          where: {
            ...activeJobs(),
            applications: { none: { candidateId } },
            ...(p.preference
              ? {
                  OR: ["title", "department", "location"].map((k) => ({
                    [k]: { contains: p.preference, mode: "insensitive" },
                  })),
                }
              : {}),
          },
          orderBy: { publishedAt: "desc" },
          take: 4,
        })
      : [];
  const stats = [
    ["Applications", apps.length, Files, "applications"],
    [
      "Under review",
      apps.filter((a) => a.publicStage === "Under review").length,
      Clock3,
      "applications",
    ],
    [
      "Shortlisted",
      apps.filter((a) => a.publicStage === "Shortlisted").length,
      Star,
      "applications",
    ],
    ["Upcoming interviews", upcoming.length, CalendarDays, "interviews"],
    ["Unread messages", unread, Mail, "inbox?filter=unread"],
  ] as const;
  const filtered = messages.filter(
    (m) =>
      (q.filter === "archived" ? m.archived : !m.archived) &&
      (!q.filter ||
        !["read", "unread"].includes(q.filter) ||
        Boolean(m.readAt) === (q.filter === "read")) &&
      (!q.job || m.applicationId === q.job) &&
      (!q.category || m.category === q.category) &&
      (!q.date ||
        m.visibleAt.toLocaleDateString("en-CA", { timeZone: zone }) ===
          q.date) &&
      (!q.search ||
        [m.body, m.subject]
          .join(" ")
          .toLowerCase()
          .includes(String(q.search).toLowerCase())),
  );
  const list = (rows: typeof apps) => (
    <>
      {rows.length === 0 && (
        <p>
          No applications yet. <Link href={jobs}>Find jobs</Link>
        </p>
      )}
      {rows.map((a) => (
        <Link
          className="cp-item"
          key={a.id}
          href={base + "applications/" + a.id}
        >
          <div>
            <strong>{a.job.title}</strong>
            <small>
              {a.job.jobCode} · {day(a.submittedAt)}
            </small>
          </div>
          {badge(a.publicStage)}
        </Link>
      ))}
    </>
  );
  const savedList = (
    <>
      {!saved.length && <p>Save a vacancy or start a draft to see it here.</p>}
      {saved.map(({ job, saved, draft }) => (
        <div key={job.id} className="cp-item">
          <Link href={jobs + "/" + job.slug + (draft ? "/apply" : "")}>
            {job.title}
            <small>
              {job.jobCode} · {draft ? "Continue draft" : job.location}
            </small>
          </Link>
          {saved && (
            <Toggle
              signedIn
              locale="en"
              callback="/candidate/saved-jobs"
              value={{ kind: "save", jobId: job.id, enabled: false }}
            />
          )}
        </div>
      ))}
    </>
  );
  const interview = (a: (typeof apps)[number]) => {
    const i = a.interview;
    if (!i) return null;
    return (
      <section key={a.id} className="cp-panel">
        <div className="cp-row">
          <h2>{a.job.title}</h2>
          {badge(i.response)}
        </div>
        <strong>
          {day(i.startsAt)} · {clock(i.startsAt)} · {i.duration} minutes
        </strong>
        <p>
          {i.format} ·{" "}
          {i.venue.startsWith("https://") ? (
            <a href={i.venue} rel="noreferrer">
              Join meeting
            </a>
          ) : (
            i.venue
          )}
        </p>
        <p>{i.instructions}</p>
        {a.publicStage === "Interview scheduled" && (
          <>
            <a download href={file(a.id, "calendar")}>
              <Download size={16} /> Add to calendar (.ics)
            </a>
            {i.response === "Pending" && i.startsAt > new Date() && (
              <form action={candidateAction} className="cp-actions">
                <input type="hidden" name="id" value={a.id} />
                <input type="hidden" name="revision" value={i.revision} />
                {[
                  "Confirmed",
                  "Declined",
                  ...(i.allowReschedule ? ["Reschedule requested"] : []),
                ].map((v, k) => (
                  <button key={v} name="action" value={v}>
                    {
                      ["Confirm attendance", "Decline", "Request rescheduling"][
                        k
                      ]
                    }
                  </button>
                ))}
              </form>
            )}
          </>
        )}
      </section>
    );
  };
  const related = messages.filter((m) => m.applicationId === id);
  return (
    <Shell
      key={section + unread}
      section={section}
      name={c.fullName}
      unread={unread}
    >
      {q.saved && (
        <p role="status" className="cp-toast">
          Changes saved.
        </p>
      )}
      {q.failed && (
        <p role="alert">
          We could not save that change. Check the details and try again.
        </p>
      )}
      {q.submitted && apps.some((a) => a.id === q.submitted) && (
        <p className="cp-toast" role="status">
          Application received. Reference {reference(q.submitted)}.{" "}
          <Link href="/candidate/inbox">View receipt</Link>
        </p>
      )}
      <div className="cp-row">
        <h1>
          {section === "dashboard"
            ? "Welcome, " + c.fullName.split(" ")[0]
            : titles[section]}
        </h1>
        <Link className="cp-primary" href={jobs}>
          Find jobs <ArrowUpRight size={17} />
        </Link>
      </div>
      {section === "dashboard" && (
        <>
          <div className="cp-stats">
            {stats.map(([label, count, Icon, url]) => (
              <Link key={label} href={base + url}>
                <Icon size={20} />
                <strong>{count}</strong>
                <small>{label}</small>
              </Link>
            ))}
          </div>
          <div className="cp-columns">
            <div>
              <section className="cp-panel">
                <div className="cp-row">
                  <h2>Recent applications</h2>
                  <Link href="/candidate/applications">View all</Link>
                </div>
                {list(apps.slice(0, 4))}
              </section>
              {upcoming[0] && interview(upcoming[0])}
              <section className="cp-panel">
                <h2>
                  {p.preference ? "Recommended vacancies" : "Latest vacancies"}
                </h2>
                {!suggestions.length && (
                  <p>
                    No open matches.{" "}
                    <Link href="/candidate/profile">Edit your preferences</Link>
                  </p>
                )}
                {suggestions.map((j) => (
                  <Link
                    key={j.id}
                    className="cp-item"
                    href={jobs + "/" + j.slug}
                  >
                    <div>
                      {j.title}
                      <small>
                        {j.location} · {j.jobCode}
                      </small>
                    </div>
                    <ArrowUpRight />
                  </Link>
                ))}
              </section>
              <section className="cp-panel">
                <h2>Saved jobs & drafts</h2>
                {savedList}
              </section>
            </div>
            <div>
              <section className="cp-panel">
                <h2>Profile completeness</h2>
                <strong>{complete}%</strong>
                <progress max={100} value={complete} />
                <Link href="/candidate/profile">Update profile</Link>
              </section>
              <section className="cp-panel">
                <h2>Recent activity</h2>
                {!messages.length && (
                  <p>New recruitment messages will appear here.</p>
                )}
                {messages.slice(0, 5).map((m) => (
                  <Link
                    className="cp-item"
                    href={base + "inbox/" + m.id}
                    key={m.id}
                  >
                    <div>
                      {m.subject}
                      <small>{dateTime(m.visibleAt)}</small>
                    </div>
                  </Link>
                ))}
              </section>
            </div>
          </div>
        </>
      )}
      {section === "applications" &&
        (!app ? (
          <section className="cp-panel">{list(apps)}</section>
        ) : (
          <>
            <section className="cp-panel">
              <div className="cp-row">
                <h2>{app.job.title}</h2>
                {badge(app.publicStage)}
              </div>
              <p>Job reference · {app.job.jobCode}</p>
              <p>Application reference · {reference(app.id)}</p>
              <p>
                Submitted {dateTime(app.submittedAt)} · Closing date{" "}
                {app.job.closingAt
                  ? day(app.job.closingAt)
                  : "Open until filled"}
              </p>
              <h2>Recruitment timeline</h2>
              <ol className="cp-timeline">
                <li>Submitted · {dateTime(app.submittedAt)}</li>
                {related
                  .slice()
                  .reverse()
                  .filter((m) => m.category !== "update")
                  .map((m) => (
                    <li key={m.id}>
                      <Link href={base + "inbox/" + m.id}>{m.subject}</Link> ·{" "}
                      {day(m.visibleAt)}
                    </li>
                  ))}
                <li>
                  <CheckCircle2 size={16} /> {app.publicStage}
                </li>
              </ol>
              <h2>Submitted documents</h2>
              <div className="cp-actions">
                <a href={file(app.id, "resume")}>{app.resumeFileName}</a>
                <a href={file(app.id, "letter")}>Cover letter</a>
                {typeof (app.answers as Record<string, unknown>)
                  ?.certificateKey === "string" && (
                  <a href={file(app.id, "certificate")}>Certifications</a>
                )}
                {app.attachments.map((d) => (
                  <a key={d.id} href={"/api/candidate/files/" + d.id}>
                    {d.name}
                  </a>
                ))}
              </div>
              <Link href={"/candidate/inbox?job=" + app.id}>
                View correspondence
              </Link>
              {eligible.includes(app.publicStage) &&
                process.env.CANDIDATE_WITHDRAWAL !== "false" && (
                  <details>
                    <summary>Withdraw application</summary>
                    <form action={candidateAction}>
                      <input type="hidden" name="id" value={app.id} />
                      <label>
                        <input type="checkbox" required name="confirm" /> I
                        understand withdrawal is final.
                      </label>
                      <button name="action" value="withdraw">
                        Confirm withdrawal
                      </button>
                    </form>
                  </details>
                )}
            </section>
            {interview(app)}
          </>
        ))}
      {section === "interviews" &&
        (apps.some((a) => a.interview) ? (
          apps.filter((a) => a.interview).map(interview)
        ) : (
          <section className="cp-panel">No interviews scheduled.</section>
        ))}
      {section === "saved-jobs" && (
        <section className="cp-panel">{savedList}</section>
      )}
      {section === "inbox" && (
        <>
          <form className="cp-filter" method="get" action="/candidate/inbox">
            <input
              aria-label="Search messages"
              placeholder="Search messages"
              name="search"
              defaultValue={q.search}
            />
            <select name="filter" aria-label="Folder" defaultValue={q.filter}>
              <option value="">All messages</option>
              <option value="unread">Unread</option>
              <option value="read">Read</option>
              <option value="archived">Archived</option>
            </select>
            <select name="job" aria-label="Vacancy" defaultValue={q.job}>
              <option value="">All vacancies</option>
              {apps.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.job.title}
                </option>
              ))}
            </select>
            <select
              name="category"
              aria-label="Category"
              defaultValue={q.category}
            >
              <option value="">All categories</option>
              {Object.entries(noticeTitles).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <input
              name="date"
              type="date"
              aria-label="Message date"
              defaultValue={q.date}
            />
            <button>Filter</button>
          </form>
          <div className={"cp-columns cp-inbox" + (id ? " opened" : "")}>
            <section className="cp-panel">
              {!filtered.length && <p>No matching messages.</p>}
              {filtered.map((m) => (
                <Link
                  key={m.id}
                  className={"cp-item" + (m.readAt ? "" : " unread")}
                  href={base + "inbox/" + m.id}
                >
                  <div>
                    <small>
                      {m.readAt ? "Read" : "● Unread"} · {day(m.visibleAt)}
                    </small>
                    {m.subject}
                  </div>
                </Link>
              ))}
            </section>
            <article className="cp-panel">
              {message ? (
                <>
                  <Link href="/candidate/inbox">← Inbox</Link>
                  <small>
                    {noticeTitles[message.category as Kind]} ·{" "}
                    {dateTime(message.visibleAt)}
                  </small>
                  <h2>{message.subject}</h2>
                  <p className="cp-letter">{message.body}</p>
                  {message.attachmentKey && (
                    <a href={file(message.id, "message")}>
                      Download attachment
                    </a>
                  )}
                  <Link href={base + "applications/" + message.applicationId}>
                    View application and interview
                  </Link>
                  <form action={candidateAction} className="cp-actions">
                    <input type="hidden" name="id" value={message.id} />
                    <button
                      name="action"
                      value={message.readAt ? "unread" : "read"}
                    >
                      {message.readAt ? "Mark unread" : "Mark read"}
                    </button>
                    <button
                      name="action"
                      value={message.archived ? "restore" : "archive"}
                    >
                      {message.archived ? "Restore" : "Archive"}
                    </button>
                  </form>
                </>
              ) : (
                <p>Select a message to read it.</p>
              )}
            </article>
          </div>
        </>
      )}
      {section === "documents" && (
        <section className="cp-panel">
          <h2>Document library</h2>
          <p>
            Saved files remain available with each application that used them.
            Upload a new version for future applications.
          </p>
          <form className="cp-filter" action={candidateAction}>
            <select name="kind" aria-label="Document type">
              {["CV", "Cover letter", "Academic", "Certification", "Other"].map(
                (k) => (
                  <option key={k}>{k}</option>
                ),
              )}
            </select>
            <input
              name="file"
              aria-label="Upload file"
              type="file"
              required
              accept=".pdf,.doc,.docx,.odt,.rtf"
            />
            <button name="action" value="upload">
              Upload · 5 MB max
            </button>
          </form>
          {account.documents.map((d) => (
            <a
              key={d.id}
              className="cp-item"
              href={"/api/candidate/files/" + d.id}
            >
              {d.kind} · {d.name} · {day(d.createdAt)}
              <Download size={17} />
            </a>
          ))}
        </section>
      )}
      {section === "profile" && (
        <form action={candidateAction} className="cp-panel">
          <h2>Reusable application details</h2>
          <p>Changes apply to future applications only.</p>
          <div className="cp-fields">
            {keys.map((k) => (
              <label key={k}>
                {labels[k][0]}
                {k === "employed" ? (
                  <select name={k} defaultValue={details[k]}>
                    <option value="">—</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                ) : multiline.has(k) ? (
                  <textarea
                    name={k}
                    maxLength={limit(k)}
                    defaultValue={details[k]}
                  />
                ) : (
                  <input
                    name={k}
                    readOnly={k === "email"}
                    required={k === "firstName" || k === "lastName"}
                    type={dates.has(k) ? "date" : "text"}
                    maxLength={limit(k)}
                    defaultValue={details[k]}
                  />
                )}
              </label>
            ))}
            <label>
              Preferred job title, location or department
              <input
                name="preference"
                defaultValue={p.preference}
                maxLength={100}
              />
            </label>
            <label>
              Skills
              <textarea
                name="skills"
                defaultValue={p.skills}
                maxLength={1200}
              />
            </label>
            <label>
              References
              <textarea
                name="references"
                defaultValue={p.references}
                maxLength={1500}
              />
            </label>
            <label>
              Default cover letter
              <textarea
                name="letter"
                defaultValue={p.letter}
                maxLength={2000}
              />
            </label>
          </div>
          <button name="action" value="profile">
            Save profile
          </button>
        </form>
      )}
      {section === "settings" && (
        <form action={candidateAction} className="cp-panel">
          <h2>Communication preferences</h2>
          <label>
            <input
              type="checkbox"
              name="notify"
              defaultChecked={account.notifyEmail}
            />{" "}
            Email me a copy of recruitment notices when email delivery is
            available.
          </label>
          <p>
            Portal messages are always available.{" "}
            {emailNotificationsEnabled()
              ? ""
              : "Email delivery is currently off."}
          </p>
          <button name="action" value="settings">
            Save settings
          </button>
          <Link href="/candidate/recover">Password recovery</Link>
          <Link href="/dashboard">Job alert settings</Link>
        </form>
      )}
      {section === "help" && (
        <section className="cp-panel">
          <h2>Contact the recruitment team</h2>
          <p>
            Include your job and application references. Never send passwords.
          </p>
          <a href={"mailto:" + contact}>{contact}</a>
        </section>
      )}
    </Shell>
  );
}
