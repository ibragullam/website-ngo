import {recordAllowed} from "@/features/procurement/model";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  Plus,
  Layers3,
  ClipboardCheck,
  Users,
  FileText,
} from "lucide-react";
import { prisma as db } from "@/lib/prisma";
import { DataTable } from "@/components/layout/data-table";
import {
  admin,
  status,
  accepting,
  type RecordState,
  when,
} from "@/features/procurement/model";
import { requireProcurement } from "@/features/procurement/data";
import { change } from "@/features/procurement/console-actions";
import { demoMode } from "@/config/demo";
import { manage } from "@/features/procurement/supply";
export const instant = false;
const root = "/admin/procurement/";
const labels: Record<string, string> = {
  overview: "Procurement overview",
  opportunities: "Opportunities",
  categories: "Procurement categories",
  prequalification: "Supplier prequalification",
  suppliers: "Supplier register",
  applications: "Applications & submissions",
  evaluations: "Evaluations & approvals",
  awards: "Contracts & awards",
  communications: "Communications",
};
const date = (d: Date | null) =>
  d ? new Date(+d + 10800000).toISOString().slice(0, 10) : "—";
function Chart({ label, values }: { label: string; values: string[] }) {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) || 0) + 1);
  return (
    <article className="sheet">
      <h2>{label}</h2>
      {!values.length && <p className="empty">No records yet</p>}
      {[...counts].sort().map(([k, v]) => (
        <div key={k} className="chart-row">
          <div className="line">
            <span>{k}</span>
            <strong>{v}</strong>
          </div>
          <progress aria-label={k} value={v} max={values.length} />
        </div>
      ))}
    </article>
  );
}
export default async function Console({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const { section } = await params,
    q = await searchParams;
  if (!Object.hasOwn(labels, section)) notFound();
  const { p, access } = await requireProcurement(),
    org = p.organizationId,
    can = (s: string) => access.includes(s);
  const full = can("intake") || can("decide") || can("audit"),
    financial = can("decide") || can("audit"),
    review = financial || can("evaluate");
  if (
    ([
      "suppliers",
      "applications",
      "prequalification",
      "communications",
    ].includes(section) &&
      !full) ||
    (section === "awards" && !financial) ||
    (section === "evaluations" && !review && !can("intake"))
  )
    redirect("/admin/unauthorized");
  const now = new Date().getTime(),
    demo = await demoMode(),
    tab = String(q.view || "");
  const here = root + section;
  const tabs = (list: string[]) => (
    <nav className="tabs">
      {list.map((v, i) => (
        <Link
          key={v}
          href={here + "?view=" + encodeURIComponent(v)}
          aria-current={v === tab || (!tab && !i) ? "page" : undefined}
        >
          {v}
        </Link>
      ))}
    </nav>
  );
  const reason = (
    <label>
      Reason or evidence
      <input name="reason" required minLength={3} maxLength={1000} />
    </label>
  );
  const submit = (op: string, text: string) => (
    <button className="primary" name="op" value={op}>
      {text}
    </button>
  );
  const hidden = (id: string) => <input type="hidden" name="id" value={id} />;
  const header = (
    <>
      <header className="desk-head">
        <div>
          <p className="kicker">Procurement management</p>
          <h1>{labels[section]}</h1>
          <p className="subtle">
            {p.organizationName} · {date(new Date(now))} · East Africa Time
          </p>
        </div>
        <div className="tools">
          {section !== "overview" && (
            <Link href={root + "overview"}>Overview</Link>
          )}
          {can("create") && (
            <Link className="action" href={admin + "?view=new"}>
              <Plus size={16} />
              New opportunity
            </Link>
          )}
        </div>
      </header>
      {q.error && (
        <p role="alert">
          Unable to save. Check the dates, role, reference and current approval
          stage.
        </p>
      )}
      {q.saved && <p role="status">Changes saved.</p>}
    </>
  );
  const [settings, cats, cases, contracts] = await Promise.all([
    db.cmsSetting.findMany({
      where: { organizationId: org, key: { startsWith: "proc-item:" } },
      select: { value: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
    db.supplyCategory.findMany({
      where: { org },
      orderBy: { position: "asc" },
    }),
    full || can("evaluate")
      ? db.supplyCase.findMany({
          where: {
            supplier: { org },
            category: { org },
            ...(!full ? { assigned: p.userId } : {}),
          },
          select: {
            id: true,
            supplierId: true,
            supplier: { select: { name: true, suspended: true } },
            category: { select: { code: true, year: true } },
            stage: true,
            assigned: true,
            title: true,
            notice: true,
            workflow: true,
            created: true,
            updated: true,
            until: true,
            proposal: true,
          },
          orderBy: { updated: "desc" },
        })
      : [],
    financial
      ? db.supplyContract.findMany({
          where: { org, application: { supplier: { org } } },
          select: {
            id: true,
            reference: true,
            caseId: true,
            amount: true,
            currency: true,
            officer: true,
            stage: true,
            starts: true,
            ends: true,
            creator: true,
            reminderDays: true,
          },
          orderBy: { ends: "asc" },
        })
      : [],
  ]);
  const records = settings.map((r) => r.value as unknown as RecordState).filter(r=>recordAllowed(access,r));
  const live = records.flatMap((r) =>
    r.live && Date.parse(r.live.publish) <= now ? [r.live] : [],
  );
  const open = live.filter((n) => accepting(status(n, now)));
  const qualified = cases.filter(
    (c) =>
      !c.supplier.suspended &&
      c.stage === "Prequalified" &&
      c.until &&
      +c.until > now,
  );
  const expiring = contracts.filter(
    (c) =>
      c.stage === "Approved" &&
      +c.ends >= now &&
      +c.ends <= now + c.reminderDays * 86400000,
  );
  const detail = (id: string) =>
    manage +
    "?tab=" +
    (section === "evaluations" ? "Evaluations" : "Applications") +
    "&id=" +
    id;
  if (section === "overview") {
    const [suppliers, pending, expires, recent] = full
      ? await Promise.all([
          db.supplier.count({ where: { org } }),
          db.supplyDocument.count({
            where: { supplier: { org }, review: "Pending" },
          }),
          db.supplyDocument.count({
            where: {
              supplier: { org },
              expires: { gte: new Date(now), lte: new Date(now + 2592000000) },
            },
          }),
          db.supplyMessage.findMany({
            where: { supplier: { org } },
            select: { subject: true, created: true },
            orderBy: { created: "desc" },
            take: 4,
          }),
        ])
      : ([0, 0, 0, []] as const);
    const tiles: [string, number, string][] = [
      ["Opportunities", records.length, "opportunities"],
      [
        "Active tenders",
        open.filter((n) =>
          ["Tender", "ITT", "Invitation for Bids"].includes(n.category),
        ).length,
        "opportunities?view=Active%20tenders",
      ],
      [
        "Active consultancies",
        open.filter((n) => n.category === "Consultancy").length,
        "opportunities?view=Active%20consultancies",
      ],
      ["Categories", cats.length, "categories"],
      [
        "Open prequalification",
        open.filter((n) => n.category === "Supplier Prequalification").length,
        "opportunities?view=Open%20periods",
      ],
      [
        "Awarded",
        live.filter((n) => n.decision === "Awarded").length,
        "opportunities?view=Awarded",
      ],
      [
        "Closing soon",
        open.filter((n) => status(n, now) === "Closing soon").length,
        "opportunities?view=Closing%20soon",
      ],
      [
        "Notice approvals",
        records.filter((r) => ["Reviewed", "Pending review"].includes(r.stage))
          .length,
        "opportunities?view=Pending%20approval",
      ],
    ];
    if (full)
      tiles.push(
        ["Registered suppliers", suppliers, "suppliers"],
        [
          "Prequalified",
          new Set(qualified.map((c) => c.supplierId)).size,
          "suppliers?view=Prequalified",
        ],
        ["Applications", cases.length, "applications"],
        [
          "Pending evaluation",
          cases.filter((c) => c.stage === "Under review").length,
          "evaluations?status=Under%20review",
        ],
        [
          "Pending decisions",
          cases.filter((c) => ["Proposed", "Endorsed"].includes(c.stage))
            .length,
          "evaluations?status=Proposed",
        ],
        [
          "Clarifications",
          cases.filter((c) => c.stage === "Clarification").length,
          "applications?status=Clarification",
        ],
        ["Documents pending", pending, "suppliers?view=Documents"],
        ["Expiring documents", expires, "suppliers?view=Expiring"],
      );
    if (financial)
      tiles.push([
        "Expiring contracts",
        expiring.length,
        "awards?view=Expiring",
      ]);
    return (
      <section className="desk">
        {header}
        <div className="tiles">
          {tiles.map(([key, v, path], i) => {
            const Icon = [Layers3, FileText, Users, ClipboardCheck][i % 4];
            return (
              <Link
                key={key}
                href={root + path}
                className={
                  "sheet stat " +
                  (v && /Pending|Closing|Expiring/.test(key) ? "alert" : "")
                }
              >
                <span className="line">
                  <Icon size={20} />
                  <ArrowUpRight size={15} />
                </span>
                <strong>{v}</strong>
                {key}
              </Link>
            );
          })}
        </div>
        <div className="charts">
          <section className="sheet stack">
            <h2>Upcoming deadlines</h2>
            {!open.length && <p className="empty">No upcoming deadlines</p>}
            {open
              .sort((a, b) => a.close.localeCompare(b.close))
              .slice(0, 5)
              .map((n) => (
                <Link className="line" key={n.id} href={admin + "?id=" + n.id}>
                  <CalendarDays size={16} />
                  {n.title}
                  <small>{when(n.close)}</small>
                </Link>
              ))}
          </section>
          <Chart
            label="Opportunities by type"
            values={records.map((r) => r.draft.category)}
          />
          <Chart
            label="Monthly activity"
            values={settings.filter(r=>recordAllowed(access,r.value as unknown as RecordState)).map((r) => date(r.updatedAt).slice(0, 7))}
          />
          {full && (
            <>
              <Chart
                label="Suppliers by category"
                values={[
                  ...new Set(
                    cases.map((c) => c.category.code + "|" + c.supplierId),
                  ),
                ].map((v) => v.split("|")[0])}
              />
              <Chart
                label="Application status"
                values={cases.map((c) => c.stage)}
              />
              <Chart
                label="Annual prequalification"
                values={cases
                  .filter((c) => c.workflow === "Prequalification")
                  .map((c) => c.category.year + " · " + c.stage)}
              />
            </>
          )}
          <Chart
            label="Awards by category"
            values={live
              .filter((n) => n.decision === "Awarded")
              .flatMap((n) => n.codes || [])}
          />
          <article className="sheet stack">
            <h2>Recently updated</h2>
            {records.slice(0, 5).map((r) => (
              <Link key={r.draft.id} href={admin + "?id=" + r.draft.id}>
                {r.draft.title} · {r.stage}
              </Link>
            ))}
            <Link href={admin}>Manage notices →</Link>
          </article>
          {full && (
            <article className="sheet stack">
              <h2>Recent notifications</h2>
              {recent.map((m, i) => (
                <p key={i}>
                  {m.subject} · {date(m.created)}
                </p>
              ))}
              <Link href={root + "communications"}>Delivery history →</Link>
            </article>
          )}
        </div>
        <nav className="tabs">
          <Link href={root + "reports"}>Reports</Link>
          {can("settings") && (
            <Link href={admin + "?view=settings"}>Types & access</Link>
          )}
          {can("audit") && (
            <Link href={manage + "?tab=Audit"}>Audit history</Link>
          )}
        </nav>
      </section>
    );
  }
  if (section === "opportunities") {
    const users = await db.user.findMany({
      where: {
        id: {
          in: records
            .map((r) => r.editor)
            .filter((id) => /^[0-9a-f-]{36}$/i.test(id)),
        },
        roleAssignments: { some: { role: { organizationId: org } } },
      },
      select: { id: true, name: true },
    });
    const rows = records.flatMap((r) => {
      const n = r.draft,
        s = r.live ? status(r.live, now) : r.stage;
      const active = r.live && accepting(s);
      const filters: Record<string, boolean> = {
        "Active tenders":
          !!active &&
          ["Tender", "ITT", "Invitation for Bids"].includes(n.category),
        "Active consultancies": !!active && n.category === "Consultancy",
        "Open periods": !!active && n.category === "Supplier Prequalification",
        "Pending approval": ["Reviewed", "Pending review"].includes(r.stage),
        Published: !!r.live && Date.parse(r.live.publish) <= now,
        Tender: ["Tender", "ITT", "Invitation for Bids"].includes(n.category),
      };
      if (
        tab &&
        tab !== "All" &&
        !(Object.hasOwn(filters, tab)
          ? filters[tab]
          : [n.category, r.stage, s].includes(tab))
      )
        return [];
      return [
        {
          id: n.id,
          href: admin + "?id=" + n.id,
          values: [
            n.ref,
            n.title,
            n.category,
            n.codes?.join(", ") || "—",
            n.publish.slice(0, 10),
            n.close ? when(n.close) : "—",
            full
              ? String(cases.filter((c) => c.notice === n.id).length)
              : "Restricted",
            r.stage === "Published" || r.stage === "Scheduled" ? s : r.stage,
            users.find((u) => u.id === r.editor)?.name || "—",
          ],
        },
      ];
    });
    return (
      <section className="desk">
        {header}
        {tabs([
          "All",
          "Tender",
          "Consultancy",
          ...(can("tender-editor")?[]:["RFQ","RFP"]),
          "Draft",
          "Pending approval",
          "Published",
          "Closed",
          "Awarded",
          "Archived",
          ...(can("tender-editor")?[]:["Supplier Prequalification"]),
        ])}
        <DataTable
          title={tab || "All opportunities"}
          headers={[
            "Reference",
            "Title",
            "Type",
            "Category",
            "Publication",
            "Deadline",
            "Applications",
            "Status",
            "Editor",
          ]}
          rows={rows}
          filters={[2, 7]}
          initial={String(q.q || "")}
          exportable={full}
        />
        <Link href={admin}>Editorial workflow & history →</Link>
      </section>
    );
  }
  if (section === "categories") {
    const groups = [...new Set(cats.map((c) => c.group))];
    return (
      <section className="desk">
        {header}
        {tabs(["Register", "Grouped"])}
        <div className="tools">
          <Link href={manage + "?tab=Categories"}>Category editor</Link>
          {can("settings") && (
            <Link href={manage + "?tab=Requirements"}>
              Document requirements
            </Link>
          )}
        </div>
        {tab === "Grouped" ? (
          groups.map((g) => (
            <details className="sheet" key={g}>
              <summary>
                {g} · {cats.filter((c) => c.group === g).length}
              </summary>
              {cats
                .filter((c) => c.group === g)
                .map((c) => (
                  <p key={c.id}>
                    <Link href={manage + "?tab=Categories&id=" + c.id}>
                      {c.code}
                    </Link>{" "}
                    · {c.display}
                  </p>
                ))}
            </details>
          ))
        ) : (
          <DataTable
            title="Categories"
            headers={[
              "Reference",
              "Description",
              "Group",
              "Year",
              "Status",
              "Opportunities",
              "Qualified suppliers",
            ]}
            filters={[2, 3, 4]}
            exportable={full}
            rows={cats.map((c) => ({
              id: c.id,
              href: manage + "?tab=Categories&id=" + c.id,
              values: [
                c.code,
                c.display,
                c.group,
                String(c.year),
                c.active ? "Active" : "Inactive",
                String(
                  records.filter((r) => r.draft.codes?.includes(c.code)).length,
                ),
                full
                  ? String(
                      new Set(
                        qualified
                          .filter((x) => x.category.code === c.code)
                          .map((x) => x.supplierId),
                      ).size,
                    )
                  : "Restricted",
              ],
            }))}
          />
        )}
        {can("settings") && (
          <details className="sheet">
            <summary>Prepare an inactive annual register</summary>
            <form action={change} className="stack">
              <label>
                Copy year
                <select name="from">
                  {[...new Set(cats.map((c) => c.year))].map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </label>
              <label>
                New year
                <input
                  required
                  type="number"
                  name="year"
                  min={2028}
                  max={2099}
                />
              </label>
              {reason}
              {submit("prepare", "Create register")}
            </form>
          </details>
        )}
      </section>
    );
  }
  if (section === "suppliers") {
    const match = String(q.q || "").slice(0, 100),
      page = Math.max(0, Math.min(100000, Number.parseInt(q.page) || 0));
    const near = { gte: new Date(now), lte: new Date(now + 2592000000) };
    const people = await db.supplier.findMany({
      where: {
        org,
        ...(q.id ? { id: q.id } : {}),
        ...(match
          ? {
              OR: [
                { name: { contains: match, mode: "insensitive" } },
                { email: { contains: match, mode: "insensitive" } },
              ],
            }
          : {}),
        ...(tab === "Suspended"
          ? { suspended: true }
          : tab === "Pending"
            ? { verified: false }
            : tab === "Companies"
              ? { kind: "Company" }
              : tab === "Consultants"
                ? { kind: "Individual consultant" }
                : tab === "Prequalified"
                  ? { id: { in: qualified.map((c) => c.supplierId) } }
                  : tab === "Expired"
                    ? {
                        cases: {
                          some: {
                            stage: "Prequalified",
                            until: { lt: new Date(now) },
                          },
                        },
                      }
                    : tab === "Documents"
                      ? { documents: { some: { review: "Pending" } } }
                      : tab === "Expiring"
                        ? { documents: { some: { expires: near } } }
                        : {}),
      },
      orderBy: [{ name: "asc" }, { id: "asc" }],
      skip: page * 100,
      take: 101,
      select: {
        id: true,
        name: true,
        email: true,
        kind: true,
        verified: true,
        suspended: true,
        created: true,
      },
    });
    if (q.id) {
      const s = people[0];
      if (!s) notFound();
      const record = await db.supplier.findFirstOrThrow({
        where: { org, id: s.id },
        select: {
          profile: true,
          documents: {
            select: { id: true, kind: true, expires: true, review: true },
          },
          messages: {
            select: { subject: true, created: true, delivery: true },
            take: 50,
            orderBy: { created: "desc" },
          },
        },
      });
      const history = cases.filter((c) => c.supplierId === s.id);
      const sections = [
        "Overview",
        "Contact",
        "Documents",
        "Qualifications",
        "Applications",
        ...(financial ? ["Contracts"] : []),
        "Communications",
        "Activity",
      ];
      const part = sections.includes(q.part) ? q.part : "Overview";
      return (
        <section className="desk">
          {header}
          <article className="sheet stack">
            <Link href={here}>← Supplier register</Link>
            <h2>{s.name}</h2>
            <p>
              {s.kind} · {s.id}
            </p>
            <nav className="tabs">
              {sections.map((k) => (
                <Link
                  aria-current={k === part ? "page" : undefined}
                  key={k}
                  href={here + "?id=" + s.id + "&part=" + k}
                >
                  {k}
                </Link>
              ))}
            </nav>
            {part === "Overview" && (
              <>
                <p>
                  {s.email} · Registered {date(s.created)} ·{" "}
                  {s.suspended
                    ? "Suspended"
                    : s.verified
                      ? "Verified"
                      : "Pending"}
                </p>
                {can("decide") && (
                  <form action={change} className="tools">
                    {hidden(s.id)}
                    {reason}
                    {s.suspended
                      ? submit("restore", "Restore account")
                      : submit("suspend", "Suspend account")}
                  </form>
                )}
              </>
            )}
            {part === "Contact" &&
              Object.entries(record.profile as Record<string, string>).map(
                ([k, v]) => (
                  <p key={k}>
                    <strong>{k}</strong> · {String(v)}
                  </p>
                ),
              )}
            {part === "Documents" &&
              record.documents.map((d) => (
                <div className="line" key={d.id}>
                  <p>
                    {d.kind} · {date(d.expires)} · {d.review}
                  </p>
                  {financial && demo && (
                    <a href={"/api/admin/procurement/document/" + d.id}>
                      Download private PDF
                    </a>
                  )}
                  {can("decide") && d.review === "Pending" && (
                    <form action={change} className="tools">
                      {hidden(d.id)}
                      <select aria-label="Document outcome" name="review">
                        <option>Verified</option>
                        <option>Rejected</option>
                      </select>
                      {reason}
                      {submit("verify", "Confirm and notify")}
                    </form>
                  )}
                </div>
              ))}
            {["Applications", "Qualifications", "Activity"].includes(part) &&
              history
                .filter(
                  (c) =>
                    part !== "Qualifications" ||
                    c.workflow === "Prequalification",
                )
                .map((c) => (
                  <Link key={c.id} href={detail(c.id)}>
                    {date(c.updated)} · {c.title} · {c.category.code} ·{" "}
                    {c.stage} · {date(c.until)}
                  </Link>
                ))}
            {part === "Contracts" &&
              contracts
                .filter((c) => history.some((x) => x.id === c.caseId))
                .map((c) => (
                  <Link key={c.id} href={root + "awards?id=" + c.id}>
                    {c.reference} · {c.stage}
                  </Link>
                ))}
            {part === "Communications" &&
              record.messages.map((m, i) => (
                <p key={i}>
                  {date(m.created)} · {m.subject} · {m.delivery}
                </p>
              ))}
          </article>
        </section>
      );
    }
    return (
      <section className="desk">
        {header}
        {tabs([
          "All",
          "Consultants",
          "Companies",
          "Pending",
          "Prequalified",
          "Expired",
          "Suspended",
          "Documents",
          "Expiring",
        ])}
        <form className="tools">
          <input type="hidden" name="view" value={tab} />
          <input
            name="q"
            aria-label="Find by name or email"
            placeholder="Name or email across register"
            defaultValue={match}
          />
          <button>Find supplier</button>
          <a href={manage + "/export"}>Full register CSV</a>
        </form>
        <DataTable
          title="Suppliers"
          filters={[2, 4]}
          exportable
          headers={[
            "Name",
            "Reference",
            "Type",
            "Email",
            "Status",
            "Applications",
            "Qualified categories",
          ]}
          rows={people.slice(0, 100).map((s) => ({
            id: s.id,
            href: here + "?id=" + s.id,
            values: [
              s.name,
              s.id,
              s.kind,
              s.email,
              s.suspended ? "Suspended" : s.verified ? "Verified" : "Pending",
              String(cases.filter((c) => c.supplierId === s.id).length),
              qualified
                .filter((c) => c.supplierId === s.id)
                .map((c) => c.category.code)
                .join(", ") || "—",
            ],
          }))}
        />
        <div className="tools">
          {[page - 1, page + 1]
            .filter((i) => i >= 0 && (i < page || people.length > 100))
            .map((i) => (
              <Link
                key={i}
                href={
                  here +
                  "?" +
                  new URLSearchParams({ page: String(i), view: tab, q: match })
                }
              >
                {i < page ? "Previous" : "Next"} 100
              </Link>
            ))}
        </div>
      </section>
    );
  }
  if (section === "communications") {
    const messages = await db.supplyMessage.findMany({
      where: {
        supplier: { org },
        ...(tab === "Failures"
          ? { delivery: "Failed" }
          : tab === "Announcements"
            ? { kind: "Amendment" }
            : {}),
      },
      orderBy: { created: "desc" },
      take: 500,
      select: {
        id: true,
        subject: true,
        kind: true,
        delivery: true,
        read: true,
        attempts: true,
        created: true,
        supplier: { select: { name: true, id: true } },
      },
    });
    return (
      <section className="desk">
        {header}
        {tabs([
          "Supplier inboxes",
          "Announcements",
          "Delivery logs",
          "Failures",
        ])}
        <Link href={manage + "?tab=Communications"}>
          Templates & local delivery controls →
        </Link>
        <DataTable
          title="Latest 500 messages"
          filters={[2, 4]}
          exportable
          headers={[
            "Subject",
            "Recipient",
            "Kind",
            "Date",
            "Status",
            "Attempts",
            "Inbox",
          ]}
          rows={messages.map((m) => ({
            id: m.id,
            href:
              root + "suppliers?id=" + m.supplier.id + "&part=Communications",
            values: [
              m.subject,
              m.supplier.name,
              m.kind,
              date(m.created),
              m.delivery,
              String(m.attempts),
              m.read ? "Read" : "Unread",
            ],
          }))}
        />
      </section>
    );
  }
  if (section === "awards") {
    const pending = contracts.filter((c) => c.stage === "Pending");
    const selected = cases.filter(
      (c) =>
        c.stage === "Selected" &&
        !c.supplier.suspended &&
        !contracts.some((r) => r.caseId === c.id),
    );
    const list = contracts.filter((c) =>
      tab === "Expiring"
        ? expiring.includes(c)
        : tab === "Pending"
          ? pending.includes(c)
          : tab === "Active"
            ? c.stage === "Approved" && +c.starts <= now && +c.ends >= now
            : tab === "Approved" || tab === "Completed"
              ? c.stage === tab
              : true,
    );
    const current = contracts.find((c) => c.id === q.id);
    const attachment =
      current && demo
        ? await db.supplyContract.count({
            where: { org, id: current.id, document: { not: null } },
          })
        : 0;
    return (
      <section className="desk">
        {header}
        {tabs([
          "Register",
          "Pending",
          "Approved",
          "Active",
          "Expiring",
          "Completed",
        ])}
        <nav className="tools">
          <Link href={admin + "?view=awards"}>Published award notices</Link>
          <Link href={root + "evaluations?status=Proposed"}>
            Pending recommendations
          </Link>
        </nav>
        {can("decide") && (
          <details className="sheet">
            <summary>Record a contract for a selected supplier</summary>
            {selected.length ? (
              <form action={change} className="inputs">
                <label>
                  Approved selection
                  <select name="id">
                    {selected.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title} · {c.supplier.name} · {c.category.code}
                      </option>
                    ))}
                  </select>
                </label>
                {[
                  "reference",
                  "officer",
                  "amount",
                  "currency",
                  "starts",
                  "ends",
                  "days",
                ].map((k) => (
                  <label key={k}>
                    {
                      (
                        {
                          reference: "Contract reference",
                          officer: "Responsible officer",
                          amount: "Approved value",
                          currency: "Currency",
                          starts: "Start date",
                          ends: "End date",
                          days: "Renewal warning (days)",
                        } as Record<string, string>
                      )[k]
                    }
                    <input
                      required
                      name={k}
                      type={
                        ["starts", "ends"].includes(k)
                          ? "date"
                          : k === "days"
                            ? "number"
                            : "text"
                      }
                      defaultValue={
                        k === "currency" ? "TZS" : k === "days" ? 30 : ""
                      }
                    />
                  </label>
                ))}
                {demo && (
                  <label>
                    Private PDF · up to 900 KB
                    <input type="file" name="document" accept=".pdf" />
                  </label>
                )}
                {reason}
                {submit("contract", "Submit for independent approval")}
              </form>
            ) : (
              <p>No eligible selections awaiting a contract.</p>
            )}
          </details>
        )}
        {current && (
          <article className="sheet stack">
            <h2>{current.reference}</h2>
            <p>
              {current.stage} · {current.amount.toString()} {current.currency} ·{" "}
              {current.officer} · {date(current.starts)} – {date(current.ends)}
            </p>
            <Link href={detail(current.caseId)}>Related application</Link>
            {!!attachment && (
              <a href={"/api/admin/procurement/contract/" + current.id}>
                Private document
              </a>
            )}
            {can("decide") &&
              (current.stage === "Approved" ||
                (current.stage === "Pending" &&
                  p.userId !== current.creator)) && (
                <form className="tools" action={change}>
                  {hidden(current.id)}
                  {reason}
                  {current.stage === "Pending" ? (
                    <>
                      {submit("authorize", "Approve and notify supplier")}
                      {submit("reject", "Reject")}
                    </>
                  ) : (
                    <>
                      {expiring.includes(current) &&
                        submit("remind", "Send inbox reminder")}
                      {submit("complete", "Mark complete")}
                    </>
                  )}
                </form>
              )}
          </article>
        )}
        <DataTable
          title="Contract register"
          exportable
          filters={[5]}
          headers={[
            "Reference",
            "Supplier",
            "Opportunity",
            "Value",
            "Officer",
            "Status",
            "Start",
            "End",
          ]}
          rows={list.map((c) => {
            const a = cases.find((x) => x.id === c.caseId);
            return {
              id: c.id,
              href: here + "?id=" + c.id,
              values: [
                c.reference,
                a?.supplier.name || "—",
                a?.title || "—",
                c.currency + " " + c.amount.toString(),
                c.officer,
                c.stage,
                date(c.starts),
                date(c.ends),
              ],
            };
          })}
        />
      </section>
    );
  }
  const pre = section === "prequalification";
  const listing = cases.filter(
    (c) =>
      (!pre || c.workflow === "Prequalification") &&
      (!q.status ||
        c.stage === q.status ||
        (q.status === "Proposed" && c.stage === "Endorsed")) &&
      (tab === "Approved suppliers"
        ? qualified.includes(c)
        : tab === "Unsuccessful"
          ? c.stage === "Not prequalified"
          : tab === "Historical"
            ? !!c.until && +c.until < now
            : true),
  );
  const reviewers = await db.user.findMany({
    where: {
      id: { in: listing.flatMap((c) => (c.assigned ? [c.assigned] : [])) },
      roleAssignments: { some: { role: { organizationId: org } } },
    },
    select: { id: true, name: true },
  });
  return (
    <section className="desk">
      {header}
      {pre &&
        tabs([
          "Applications",
          "Approved suppliers",
          "Unsuccessful",
          "Historical",
        ])}
      <div className="tools">
        {pre && (
          <>
            <Link
              href={root + "opportunities?view=Supplier%20Prequalification"}
            >
              Periods & eligibility
            </Link>
            <Link href={manage + "?tab=Categories"}>Category requirements</Link>
          </>
        )}
        {can("intake") && (
          <Link href={manage + "?tab=Applications"}>
            Record offline receipt →
          </Link>
        )}
        {q.status && <Link href={here}>Clear status filter</Link>}
      </div>
      <DataTable
        title={q.status || "Application tracking"}
        exportable={full}
        filters={[3, 5, 6]}
        headers={[
          "Reference",
          "Applicant",
          "Opportunity",
          "Category",
          "Submitted",
          "Status",
          "Reviewer",
        ]}
        rows={listing.map((c) => ({
          id: c.id,
          href: detail(c.id),
          values: [
            c.id,
            c.supplier.name,
            c.title,
            c.category.code,
            date(c.created),
            c.stage,
            reviewers.find((r) => r.id === c.assigned)?.name || "Unassigned",
          ],
        }))}
      />
    </section>
  );
}
