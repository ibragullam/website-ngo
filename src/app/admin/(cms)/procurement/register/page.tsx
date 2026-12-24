import { TemplatePreview } from "@/features/procurement/template-preview";
import Link from "next/link";
import { prisma as db } from "@/lib/prisma";
import { requireProcurement } from "@/features/procurement/data";
import { manage, kinds, docs, templates } from "@/features/procurement/supply";
import { change } from "@/features/procurement/console-actions";
import { operate } from "@/features/procurement/register-actions";
import {
  type RecordState,
  status,
  accepting,
  when,
} from "@/features/procurement/model";
import { demoMode } from "@/config/demo";
export const instant = false;
export default async function Register({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const { p, access } = await requireProcurement(),
    org = p.organizationId,
    can = (k: string) => access.includes(k),
    demo = await demoMode();
  const q = await searchParams,
    tab = q.tab || "Overview";
  const full = can("intake") || can("decide") || can("audit"),
    evaluate = can("evaluate"),
    settings = can("settings");
  const [cats, people, cases, rows, messages, logs] = await Promise.all([
    db.supplyCategory.findMany({
      where: { org },
      orderBy: { position: "asc" },
    }),
    full
      ? db.supplier.findMany({
          where: { org },
          select: {
            id: true,
            email: true,
            kind: true,
            name: true,
            verified: true,
            profile: true,
          },
        })
      : [],
    full || evaluate
      ? db.supplyCase.findMany({
          where: {
            supplier: { org },
            category: { org },
            ...(!full ? { assigned: p.userId } : {}),
          },
          include: {
            category: true,
            supplier: { select: { name: true } },
            events: { orderBy: { created: "asc" } },
          },
          orderBy: { updated: "desc" },
        })
      : [],
    db.cmsSetting.findMany({
      where: {
        organizationId: org,
        OR: [
          "proc-item:",
          "proc-role:",
          "supply-template:",
          "supply-docs:",
        ].map((startsWith) => ({ key: { startsWith } })),
      },
    }),
    full
      ? db.supplyMessage.findMany({
          where: { supplier: { org } },
          orderBy: { created: "desc" },
          take: 200,
        })
      : [],
    can("audit")
      ? db.auditLog.findMany({
          where: {
            organizationId: org,
            entityType: { in: ["supplier-register", "procurement"] },
          },
          orderBy: { createdAt: "desc" },
          take: 200,
        })
      : [],
  ]);
  const members = can("intake")
    ? await db.user.findMany({
        where: {
          id: {
            in: rows
              .filter((x) => x.value === "Evaluation Committee Member")
              .map((x) => x.key.slice(10)),
          },
          isActive: true,
          deletedAt: null,
        },
        select: { id: true, name: true },
      })
    : [];
  const notices = rows
    .filter((r) => r.key.startsWith("proc-item:"))
    .map((r) => (r.value as unknown as RecordState).live)
    .filter((n) => n && accepting(status(n, new Date().getTime())));
  const tabs = [
    "Overview",
    "Categories",
    ...(settings ? ["Requirements"] : []),
    ...(full
      ? ["Suppliers", "Applications", "Prequalification", "Communications"]
      : []),
    ...(evaluate || can("decide") || can("audit") ? ["Evaluations"] : []),
    ...(can("audit") ? ["Audit"] : []),
  ];
  const hidden = (id = "") => (
    <>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="tab" value={tab} />
    </>
  );
  const submit = (op: string, text: string) => (
    <button name="op" value={op}>
      {text}
    </button>
  );
  const reason = (
    <label>
      Internal reason or evidence
      <textarea required name="reason" maxLength={2000} />
    </label>
  );
  const approved = cases.filter(
    (c) =>
      c.stage === "Prequalified" && c.until && +c.until > new Date().getTime(),
  );
  const listing = cases.filter(
    (c) =>
      (!q.id || c.id === q.id) &&
      (!q.code || q.code === c.category.code) &&
      (tab !== "Prequalification" || c.workflow === "Prequalification") &&
      (!q.approved || approved.includes(c)),
  );
  return (
    <section className="pc pc-admin supply">
      <Link href="/admin/cms/procurement">← Procurement management</Link>
      <h1>Supplier management</h1>
      <nav className="pc-row pc-tabs">
        {tabs.map((k) => (
          <Link
            aria-current={tab === k ? "page" : undefined}
            key={k}
            href={manage + "?tab=" + k}
          >
            {k}
          </Link>
        ))}
        <Link href="/admin/procurement/reports">Reports</Link>
        {full && <a href={manage + "/export"}>Export register CSV</a>}
      </nav>
      <p role="status">
        {q.error
          ? "Unable to save. Check permissions, dates, category, duplicates and the current review stage."
          : q.saved
            ? "Saved."
            : ""}
      </p>
      {tab === "Overview" && (
        <>
          <div className="pc-grid">
            {Object.entries({
              "Active categories": cats.filter((x) => x.active).length,
              "Open notices": notices.length,
              ...(full
                ? {
                    "Registered suppliers": people.length,
                    "Qualified suppliers": new Set(
                      approved.map((x) => x.supplierId),
                    ).size,
                    "Pending approvals": cases.filter((x) =>
                      ["Proposed", "Endorsed"].includes(x.stage),
                    ).length,
                    "Awaiting review": cases.filter(
                      (x) => x.stage === "Received",
                    ).length,
                  }
                : {}),
            }).map(([k, v]) => (
              <article key={k} className="pc-box">
                <b>{k}</b>
                <h2>{v}</h2>
              </article>
            ))}
          </div>
          {full &&
            ["Stage", "Category", "Month"].map((group) => (
              <section key={group} className="pc-box">
                <h2>Applications by {group}</h2>
                {Object.entries(
                  Object.groupBy(cases, (c) =>
                    group === "Stage"
                      ? c.stage
                      : group === "Month"
                        ? c.created.toISOString().slice(0, 7)
                        : c.category.code,
                  ),
                ).map(([k, v]) => (
                  <p key={k}>
                    {k} <meter max={cases.length} value={v?.length} />{" "}
                    {v?.length}
                  </p>
                ))}
              </section>
            ))}
        </>
      )}
      {tab === "Categories" &&
        [
          ...cats.filter((c) => !q.id || c.id === q.id),
          ...(settings && !q.id ? [null] : []),
        ].map((c) => (
          <details open={!!q.id} key={c?.id || "new"} className="pc-box">
            <summary>
              {c
                ? c.code +
                  " · " +
                  c.name +
                  (c.active ? " · Active" : " · Inactive")
                : "Create a category for another year"}
            </summary>
            <p>Original description · {c?.source}</p>
            {settings && (
              <form action={operate}>
                {hidden(c?.id)}
                {(
                  [
                    "code",
                    "name",
                    "display",
                    "group",
                    "position",
                    "eligibility",
                    "requirements",
                  ] as const
                ).map((k) => (
                  <label key={k}>
                    {k}
                    <input
                      name={k}
                      readOnly={!!c && k === "code"}
                      defaultValue={c?.[k]}
                      required={!["eligibility", "requirements"].includes(k)}
                    />
                  </label>
                ))}
                <label>
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={c?.active}
                  />{" "}
                  Approved for public display
                </label>
                {reason}
                {submit("category", "Save category")}
              </form>
            )}
          </details>
        ))}
      {tab === "Suppliers" &&
        full &&
        people.map((s) => (
          <details key={s.id} className="pc-box">
            <summary>
              {s.name} · {s.kind} · {s.verified ? "Verified" : "Pending"}
            </summary>
            {s.email}
            {Object.entries(s.profile as Record<string, string>).map(
              ([k, v]) => (
                <p key={k}>
                  {k} · {String(v)}
                </p>
              ),
            )}
          </details>
        ))}
      {tab === "Applications" && can("intake") && (
        <details className="pc-box">
          <summary>Record an approved offline receipt</summary>
          <form action={operate}>
            {hidden()}
            <label>
              Verified supplier
              <select name="supplier">
                {people
                  .filter((s) => s.verified)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Open notice
              <select name="notice">
                {notices.map(
                  (n) =>
                    n && (
                      <option key={n.id} value={n.id}>
                        {n.ref} · {n.codes?.join(", ")}
                      </option>
                    ),
                )}
              </select>
            </label>
            <label>
              Category
              <select name="category">
                {cats
                  .filter((c) => c.active)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code}
                    </option>
                  ))}
              </select>
            </label>
            {reason}
            {submit("receipt", "Record receipt")}
          </form>
        </details>
      )}
      {tabs.includes(tab) &&
        ["Applications", "Evaluations", "Prequalification"].includes(tab) && (
          <>
            <form className="pc-row">
              <input type="hidden" name="tab" value={tab} />
              <label>
                Category
                <select name="code" defaultValue={q.code}>
                  <option value="">All</option>
                  {cats.map((c) => (
                    <option key={c.id}>{c.code}</option>
                  ))}
                </select>
              </label>
              <label>
                <input
                  name="approved"
                  type="checkbox"
                  defaultChecked={!!q.approved}
                />{" "}
                Valid prequalification only
              </label>
              <button>Filter</button>
            </form>
            {!listing.length && <p>No matching records.</p>}
            {listing.map((c) => (
              <article key={c.id} className="pc-box">
                {can("intake") && (
                  <details>
                    <summary>Add internal note</summary>
                    <form action={change}>
                      {hidden(c.id)}
                      {reason}
                      {submit("note", "Save staff note")}
                    </form>
                  </details>
                )}
                <h2>
                  {c.supplier.name} · {c.category.code}
                </h2>
                <p>
                  {c.title} · {c.id}
                </p>
                <b>
                  {c.stage} {c.proposal}{" "}
                  {c.until && when(c.until.toISOString())}
                </b>
                <p>
                  {c.criteria} · Technical weight {c.weight}%
                </p>
                {(can("decide") ||
                  can("audit") ||
                  can("intake") ||
                  c.assigned === p.userId) &&
                  c.events
                    .filter(
                      (e) =>
                        can("decide") ||
                        can("audit") ||
                        e.actor === p.userId ||
                        !e.evaluation,
                    )
                    .map((e) => (
                      <p key={e.id}>
                        {when(e.created.toISOString())} · {e.stage} · {e.reason}{" "}
                        {e.evaluation &&
                          (can("decide") ||
                            can("audit") ||
                            c.assigned === p.userId) &&
                          Object.entries(
                            e.evaluation as Record<string, string>,
                          ).map(([k, v]) => (
                            <span key={k}>
                              {" "}
                              · {k} {String(v)}
                            </span>
                          ))}
                      </p>
                    ))}
                {[
                  "Received",
                  "Clarification",
                  "Under review",
                  "Evaluated",
                  "Proposed",
                  "Endorsed",
                ].includes(c.stage) && (
                  <form action={operate}>
                    {hidden(c.id)}
                    <input
                      type="hidden"
                      name="version"
                      value={c.updated.toISOString()}
                    />
                    {can("intake") &&
                      ["Received", "Clarification"].includes(c.stage) && (
                        <>
                          <label>
                            Committee member
                            <select name="assigned">
                              {members.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Evaluation criteria
                            <textarea name="criteria" />
                          </label>
                          <label>
                            Technical weight % · remainder financial
                            <input
                              name="weight"
                              type="number"
                              min="0"
                              max="100"
                              defaultValue="100"
                            />
                          </label>
                          <label>
                            Additional committee members (optional)
                            <select multiple name="extra">
                              {members.map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            <input type="checkbox" name="dual" /> Require
                            independent endorsement before final approval
                          </label>
                          {submit("assign", "Assign review")}
                        </>
                      )}
                    {can("intake") &&
                      ["Received", "Under review"].includes(c.stage) && (
                        <>
                          <label>
                            Clarification request, deadline and reply channel
                            <textarea name="instructions" />
                          </label>
                          {submit("clarify", "Request clarification")}
                        </>
                      )}
                    {evaluate &&
                      c.assigned === p.userId &&
                      c.stage === "Under review" && (
                        <>
                          <label>
                            <input
                              type="checkbox"
                              required
                              name="independent"
                            />{" "}
                            I declare no conflict of interest
                          </label>
                          <label>
                            Eligibility
                            <select name="eligible">
                              <option>no</option>
                              <option>yes</option>
                            </select>
                          </label>
                          {[
                            "technical",
                            ...(c.weight < 100 ? ["financial"] : []),
                          ].map((k) => (
                            <label key={k}>
                              {k}
                              <input
                                type="number"
                                required
                                name={k}
                                min="0"
                                max="100"
                              />
                            </label>
                          ))}
                          {submit("evaluate", "Record evaluation")}
                        </>
                      )}
                    {can("intake") && c.stage === "Evaluated" && (
                      <>
                        <label>
                          Recommendation
                          <select name="proposal">
                            {(c.workflow === "Prequalification"
                              ? ["Prequalified", "Not prequalified"]
                              : ["Selected", "Not selected"]
                            ).map((x) => (
                              <option key={x}>{x}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Validity end for prequalification
                          <input type="date" name="until" />
                        </label>
                        {submit("propose", "Request approval")}
                      </>
                    )}
                    {can("decide") &&
                      ["Proposed", "Endorsed"].includes(c.stage) &&
                      !c.events.some(
                        (e) => e.actor === p.userId && e.stage === "Endorsed",
                      ) &&
                      c.proposer !== p.userId &&
                      submit(
                        "approve",
                        c.stage === "Proposed" &&
                          c.events.some(
                            (e) =>
                              (e.evaluation as { dual?: boolean } | null)?.dual,
                          )
                          ? "Endorse for final approval"
                          : "Approve and notify",
                      )}
                    {reason}
                  </form>
                )}
              </article>
            ))}
          </>
        )}
      {tab === "Requirements" &&
        settings &&
        kinds.map((kind) => (
          <details className="pc-box" key={kind}>
            <summary>{kind}</summary>
            <form action={operate}>
              {hidden(kind)}
              <label>
                Supporting documents · one per line
                <textarea
                  rows={6}
                  name="text"
                  defaultValue={String(
                    rows.find((r) => r.key === "supply-docs:" + kind)?.value ||
                      docs.join("\n"),
                  )}
                />
              </label>
              {submit("documents", "Save requirements")}
            </form>
          </details>
        ))}
      {tab === "Communications" && full && (
        <>
          {settings &&
            Object.entries(templates).map(([k, t]) => (
              <details className="pc-box" key={k}>
                <summary>{k}</summary>
                <form action={operate}>
                  {hidden(k)}
                  <TemplatePreview
                    initial={String(
                      rows.find((r) => r.key === "supply-template:" + k)
                        ?.value || t,
                    )}
                  />
                  {submit("template", "Save template")}
                </form>
              </details>
            ))}
          {messages.map((m) => (
            <form key={m.id} action={operate}>
              {hidden(m.id)}
              {m.subject} · {m.delivery} · {m.attempts} attempts{" "}
              {settings &&
                demo &&
                m.delivery !== "Local capture" &&
                submit("capture", "Capture locally")}
            </form>
          ))}
        </>
      )}
      {tab === "Audit" &&
        logs.map((l) => (
          <p key={l.id}>
            {when(l.createdAt.toISOString())} · {l.actorId} · {l.action} ·{" "}
            {l.entityId} {JSON.stringify(l.metadata)}
          </p>
        ))}
    </section>
  );
}
