import { connection } from "next/server";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Building2, Mail } from "lucide-react";
import { prisma as db } from "@/lib/prisma";
import { demoMode } from "@/config/demo";
import { account } from "@/features/procurement/supplier-actions";
import {
  root,
  documentKinds,
  kinds,
  fields,
  supplier,
} from "@/features/procurement/supply";
import { notices } from "@/features/procurement/data";
import { accepting, route, status, when } from "@/features/procurement/model";
export const instant = false;
export default async function Portal({
  params,
  searchParams,
}: {
  params: Promise<{ path?: string[] }>;
  searchParams: Promise<Record<string, string>>;
}) {
  await connection();
  const page = (await params).path?.join("/") || "dashboard",
    q = await searchParams,
    demo = await demoMode(),
    user = await supplier();
  const guest = ["login", "register", "reset", "confirm"].includes(page);
  if (!guest && !user) redirect(root + "/login");
  const nav = [
    "dashboard",
    "profile",
    "applications",
    "documents",
    "inbox",
    "notifications",
  ];
  if (!guest && !nav.includes(page)) notFound();
  const now = new Date().getTime(),
    where = { supplierId: user?.id };
  const [cases, messages, files, items] =
    user && !guest
      ? await Promise.all([
          db.supplyCase.findMany({
            where,
            select: {
              id:true,notice:true,title:true,categoryId:true,stage:true,until:true,category:{select:{code:true}},
              events: {
                select: { stage: true, created: true },
                orderBy: { created: "asc" },
              },
            },
            orderBy: { updated: "desc" },
          }),
          db.supplyMessage.findMany({ where, orderBy: { created: "desc" } }),
          db.supplyDocument.findMany({
            where,
            select: { id: true, kind: true, expires: true },
          }),
          notices("en", demo, now),
        ])
      : [[], [], [], []];
  const docs =
    user && page === "documents"
      ? await documentKinds(user.org, user.kind)
      : [];
  const unread = messages.filter((m) => !m.read).length,
    profile = user?.profile as Record<string, string> | undefined;
  const open = items
    .filter((x) => accepting(status(x, now)))
    .sort((a, b) => a.close.localeCompare(b.close));
  const attention = files.filter(
    (x) => x.expires && x.expires.getTime() < now + 2592000000,
  );
  const percent = Math.round(
    (fields.filter(
      (k) => !["TIN", "Registration number"].includes(k) && profile?.[k],
    ).length /
      (fields.length - 2)) *
      100,
  );
  return (
    <main className="pc supply">
      <nav className="pc-row">
        <Link href={"/en/" + route}>← Tenders & Consultancies</Link>
        {user && (
          <form action={account}>
            <button name="op" value="logout">
              Sign out
            </button>
          </form>
        )}
      </nav>
      <header className="pc-banner">
        <div>
          <b>
            <Building2 size={18} /> HAND IN HAND · TANZANIA
          </b>
          <h1>Supplier portal</h1>
          <p>
            {guest
              ? "Supplier and consultant accounts"
              : "Welcome, " + user?.name}
          </p>
        </div>
      </header>
      <p className="pc-warning">
        Electronic bids are disabled. Follow the submission instructions on each
        notice. {demo && "Local demo · use fictional data only."}
      </p>
      <p role="status">
        {q.error
          ? "Check the details, link or credentials and try again."
          : q.saved
            ? "Saved."
            : q.sent
              ? "For eligible accounts, check the local mail capture for a 30-minute link."
              : q.confirmed
                ? "Confirmed. Sign in to continue."
                : ""}
      </p>
      {guest ? (
        <section className="pc-box">
          <h2>
            {page === "reset"
              ? "Reset password"
              : page === "register"
                ? "Create account"
                : page === "confirm"
                  ? "Confirm email or reset"
                  : "Sign in"}
          </h2>
          {!demo && page !== "login" ? (
            <p>
              Registration and recovery are paused until verification delivery
              is approved.
            </p>
          ) : (
            <form action={account}>
              {page === "register" && (
                <>
                  <label>
                    Company or individual name
                    <input required name="name" />
                  </label>
                  <label>
                    Account type
                    <select name="kind">
                      {kinds.map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <input type="checkbox" required name="privacy" /> I agree to
                    the use of these details for supplier account administration
                    and procurement correspondence.
                  </label>
                </>
              )}
              {page !== "confirm" ? (
                <label>
                  Email
                  <input type="email" required name="email" />
                </label>
              ) : (
                <input type="hidden" name="token" value={q.token} />
              )}
              {page !== "reset" &&
                !(page === "confirm" && q.mode === "register") && (
                  <label>
                    Password · 14 characters minimum
                    <input
                      name="password"
                      type="password"
                      required
                      minLength={14}
                    />
                  </label>
                )}
              <button className="pc-primary" name="op" value={page}>
                Continue
              </button>
            </form>
          )}
          <nav className="pc-row">
            <Link href={root + "/login"}>Sign in</Link>
            <Link href={root + "/register"}>Register</Link>
            <Link href={root + "/reset"}>Forgot password?</Link>
          </nav>
        </section>
      ) : (
        <>
          <nav className="pc-row pc-tabs">
            {nav.map((k) => (
              <Link
                key={k}
                aria-current={page === k ? "page" : undefined}
                href={root + "/" + k}
              >
                {k}
                {k === "inbox" ? " (" + unread + ")" : ""}
              </Link>
            ))}
          </nav>
          {page === "dashboard" && (
            <>
              <div className="pc-grid">
                {Object.entries({
                  Profile: percent + "%",
                  Applications: cases.length,
                  "Prequalified categories": new Set(
                    cases
                      .filter(
                        (c) =>
                          c.stage === "Prequalified" &&
                          c.until &&
                          +c.until > now,
                      )
                      .map((c) => c.categoryId),
                  ).size,
                  "Open notices": open.length,
                  Unread: unread,
                  "Expiring documents": attention.length,
                }).map(([k, v]) => (
                  <section key={k} className="pc-box">
                    <strong>{k}</strong>
                    <h2>{v}</h2>
                  </section>
                ))}
              </div>
              <h2>Upcoming deadlines</h2>
              {open.slice(0, 6).map((n) => (
                <p key={n.id}>
                  <Link href={"/en/" + (n.legacy || route + "/" + n.slug)}>
                    {n.title}
                  </Link>{" "}
                  · {when(n.close)}{" "}
                  {n.codes?.some((c) =>
                    profile?.["Category interests"]?.includes(c),
                  ) && " · Recommended"}
                </p>
              ))}
              {!open.length && <p>No open opportunities.</p>}
            </>
          )}
          {page === "profile" && (
            <form className="pc-box" action={account}>
              <h2>
                {user?.kind} · {user?.email}
              </h2>
              {fields.map((k) => (
                <label key={k}>
                  {k}
                  <input name={k} defaultValue={profile?.[k]} maxLength={250} />
                </label>
              ))}
              <button name="op" value="profile">
                Save profile
              </button>
            </form>
          )}
          {["dashboard", "applications"].includes(page) && (
            <>
              <h2>Application activity</h2>
              {!cases.length && <p>No recorded applications.</p>}
              {cases.map((c) => (
                <article className="pc-box" key={c.id}>
                  <h3>
                    {c.title} · {c.category.code}
                  </h3>
                  <p>{c.id}</p>
                  <b>
                    {["Evaluated","Endorsed", "Proposed"].includes(c.stage)
                      ? "Under review"
                      : c.stage}
                  </b>
                  {c.stage === "Prequalified" &&
                    c.until &&
                    " through " + when(c.until.toISOString())}
                  <ol>
                    {c.events
                      .filter(
                        (e) => !["Internal note","Endorsed","Proposed", "Evaluated"].includes(e.stage),
                      )
                      .map((e, i) => (
                        <li key={i}>
                          {when(e.created.toISOString())} · {e.stage}
                        </li>
                      ))}
                  </ol>
                </article>
              ))}
            </>
          )}
          {["documents", "notifications"].includes(page) && (
            <section className="pc-box">
              <h2>Supporting documents</h2>
              {(page === "documents" ? files : attention).map((f) => (
                <p key={f.id}>
                  <a href={"/api/supplier-documents/" + f.id}>{f.kind}</a>{" "}
                  {f.expires && "Expires " + when(f.expires.toISOString())}
                </p>
              ))}
              {!attention.length && <p>No expiry alerts.</p>}
              {demo && page === "documents" && (
                <form action={account}>
                  <label>
                    Supporting document
                    <select name="kind">
                      {docs.map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Expiry
                    <input type="date" name="expires" />
                  </label>
                  <label>
                    PDF · 900 KB maximum · no bids
                    <input type="file" name="file" accept=".pdf" required />
                  </label>
                  <button name="op" value="documents">
                    Save document
                  </button>
                </form>
              )}
            </section>
          )}
          {["inbox", "notifications"].includes(page) && (
            <>
              <h2>
                <Mail /> Messages
              </h2>
              <form>
                <label>
                  Search
                  <input name="q" defaultValue={q.q} />
                </label>
                <button>Search</button>
              </form>
              {!messages.length && <p>No messages.</p>}
              {messages
                .filter(
                  (m) =>
                    (page === "inbox" || !m.read) &&
                    (m.subject + m.body)
                      .toLowerCase()
                      .includes(String(q.q || "").toLowerCase()),
                )
                .map((m) => (
                  <article className="pc-box" key={m.id}>
                    <b>
                      {m.read ? "Read" : "Unread"} · {m.kind} ·{" "}
                      {when(m.created.toISOString())}
                    </b>
                    <h3>{m.subject}</h3>
                    <p>{m.body}</p>
                    {m.caseId && (
                      <Link href={root + "/applications"}>{m.caseId}</Link>
                    )}
                    {items
                      .filter(
                        (n) =>
                          n.id === cases.find((c) => c.id === m.caseId)?.notice,
                      )
                      .map((n) => (
                        <p key={n.id}>
                          <Link
                            href={"/en/" + route + "/" + n.slug + "#documents"}
                          >
                            Notice, public attachments and clarification contact
                          </Link>
                        </p>
                      ))}
                    <form action={account}>
                      <input type="hidden" name="id" value={m.id} />
                      <input
                        type="hidden"
                        name="read"
                        value={m.read ? "no" : "yes"}
                      />
                      <button name="op" value="inbox">
                        {m.read ? "Mark unread" : "Mark read"}
                      </button>
                    </form>
                  </article>
                ))}
            </>
          )}
        </>
      )}
    </main>
  );
}
