import {recordAllowed,noticeAllowed} from "@/features/procurement/model";
import { DocumentUpload } from "@/components/cms/document-upload";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireProcurement, configuration } from "@/features/procurement/data";
import {
  admin,
  roles,
  status,
  accepting,
  when,
  route,
  type RecordState,
  type Attachment,
} from "@/features/procurement/model";
import { Editor, Settings, Controls } from "@/features/procurement/editor";
import { configure } from "@/features/procurement/actions";
import { Badge } from "@/features/procurement/board";
import { NoticeDetail } from "@/features/procurement/public";
export const instant = false;
export default async function Management({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const { view, id, q, saved } = await searchParams;
  const { p, access } = await requireProcurement(
    view === "new" ? "create" : view === "settings" ? "settings" : "read",
  );
  const { organizationId } = p;
  const can = (k: string) => access.includes(k);
  const now = new Date().getTime();
  const [allTypes, entries] = await Promise.all([
    configuration(organizationId),
    prisma.cmsSetting.findMany({
      where: { organizationId, key: { startsWith: "proc-item:" } },
      select: { value: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);
  const config={categories:allTypes.categories.filter(k=>noticeAllowed(access,k)),templates:allTypes.templates.filter(t=>noticeAllowed(access,t.category))};
  const records = entries.map((x) => x.value as unknown as RecordState).filter(r=>recordAllowed(access,r));
  const selected = records.find((r) => r.draft.id === id);
  if (id && !selected) notFound();
  const edit =
    selected &&
    can("edit") &&
    ["Draft", "Published", "Scheduled", "Withdrawn"].includes(selected.stage);
  const docs =
    (edit || view === "new") && can("documents")
      ? await prisma.cmsSetting.findMany({
          where: {
            organizationId,
            key: { startsWith: "resource:" },
            value: { path: ["visible"], equals: true },
          },
        })
      : [];
  const resources: Attachment[] = docs.map((d) => {
    const data = d.value as { name: string; size: number };
    return {
      id: d.key.slice(9),
      name: data.name,
      size: data.size,
      version: "1",
      group: "Supporting document",
    };
  });
  const hist =
    selected && (can("edit") || can("audit"))
      ? await prisma.cmsSetting.findMany({
          where: {
            organizationId,
            key: { startsWith: "proc-history:" + selected.draft.id + ":" },
          },
          orderBy: { updatedAt: "desc" },
          take: 50,
        })
      : [];
  const versions = hist.map(
    (h) =>
      h.value as unknown as RecordState & { action: string; reason: string },
  ).filter(r=>recordAllowed(access,r));
  const live = records.flatMap((r) =>
    r.live && Date.parse(r.live.publish) <= now ? [r.live] : [],
  );
  const active = live.filter((n) => accepting(status(n, now)));
  const alerts = records.filter((r) =>
    ["Reviewed", "Pending review"].includes(r.stage),
  );
  const distribution = [...new Set(records.map((r) => r.draft.category))];
  const isDash = !id && !view;
  const audit =
    isDash && can("audit")
      ? await prisma.auditLog.findMany({
          where: { organizationId, entityType: "cms.procurement" },
          select: {
            actor: { select: { name: true } },
            action: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
          take: 8,
        })
      : [];
  const users =
    view === "settings" && p.permissions.has("cms:users")
      ? await prisma.user.findMany({
          where: {
            isActive: true,
            deletedAt: null,
            roleAssignments: { some: { role: { organizationId } } },
          },
          select: { name: true, id: true, email: true },
        })
      : [];
  const grants = users.length
    ? await prisma.cmsSetting.findMany({
        where: { organizationId, key: { startsWith: "proc-role:" } },
      })
    : [];
  const list = records
    .filter((r) =>
      view === "archive"
        ? r.stage === "Archived"
        : view === "review"
          ? alerts.includes(r)
          : view === "awards"
            ? r.live?.decision === "Awarded"
            : view === "updates"
              ? !!r.live?.updates.length
              : true,
    )
    .filter(({ draft: n }) =>
      [n.title, n.ref, n.category]
        .join(" ")
        .toLowerCase()
        .includes(String(q || "").toLowerCase()),
    );
  const register = (
    await prisma.supplyCategory.findMany({
      where: { org: p.organizationId, active: true },
      orderBy: { position: "asc" },
    })
  ).map((r) => r.code);
  const url = (id: string) => admin + "?id=" + id;
  const old = await prisma.cmsPage.findMany({
    where: {
      organizationId,
      deletedAt: null,
      OR: [
        { slug: { startsWith: "tender-" } },
        { slug: { startsWith: "consultancy-" } },
      ],
    },
    select: { id: true, title: true, status: true },
  });
  const stats: Record<string, number> = {
    "Total notices": records.length,
    Published: live.length,
    Active: active.length,
    "Closing soon": active.filter((n) => status(n, now) === "Closing soon")
      .length,
    Drafts: records.filter((r) => r.stage === "Draft").length,
    "Pending approval": alerts.length,
    Closed: live.filter((n) => status(n, now) === "Closed").length,
    Awarded: live.filter((n) => n.decision === "Awarded").length,
  };
  return (
    <div className="pc pc-admin">
      <div className="pc-row pc-between">
        <h1>Procurement management</h1>
        {can("create") && (
          <Link className="pc-btn pc-primary" href={admin + "?view=new"}>
            + Create opportunity
          </Link>
        )}
      </div>
      <nav className="pc-row pc-tabs">
        {can("tender-editor")?<Link href="/admin/procurement/opportunities">Tenders &amp; Consultancies</Link>:<Link href="/admin/procurement/register">Supplier management</Link>}
        {[
          ["", "Dashboard"],
          ["all", "All opportunities"],
          ["review", "Review queue"],
          ["updates", "Addenda"],
          ["awards", "Awards"],
          ["archive", "Archive"],
          ...(can("settings")
            ? [["settings", "Categories, templates & access"]]
            : []),
        ].map(([key, label]) => (
          <Link
            aria-current={!id && (view || "") === key ? "page" : undefined}
            key={key}
            href={key ? admin + "?view=" + key : admin}
          >
            {label}
          </Link>
        ))}
        <Link href={"/en/" + route}>Public portal ↗</Link>
      </nav>
      {(edit || view === "new") && can("documents") && (
        <details className="pc-box">
          <summary>Upload supporting documents</summary>
          <p>
            Public notice materials only. A site manager must review and release
            each file in the document library. Save your draft before refreshing
            to see newly released files.
          </p>
          <DocumentUpload procurement />
        </details>
      )}
      {saved && (
        <div role="status" className="pc-feedback">
          Changes saved
        </div>
      )}
      {view === "settings" ? (
        <>
          <Settings config={config} />
          {!!users.length && (
            <section className="pc-box">
              <h2>Procurement access</h2>
              <p>
                Only existing CMS staff can use these assignments. Super
                administrators retain full access.
              </p>
              {users.map((u) => (
                <form key={u.id} action={configure} className="pc-row">
                  <input type="hidden" name="user" value={u.id} />
                  {u.name} · {u.email}
                  <select
                    name="role"
                    aria-label={"Role for " + u.name}
                    defaultValue={String(
                      grants.find((g) => g.key === "proc-role:" + u.id)
                        ?.value || "",
                    )}
                  >
                    <option value="">No additional access</option>
                    {Object.keys(roles).map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                  <button>Assign role</button>
                </form>
              ))}
            </section>
          )}
        </>
      ) : view === "new" ? (
        <Editor
          register={register}
          config={config}
          user={p.userId}
          resources={resources}
          access={access}
        />
      ) : selected ? (
        <div key={selected.draft.id + ":" + selected.version}>
          <Controls
            r={selected}
            user={p.userId}
            access={access}
            history={versions.map((x) => x.version)}
          />
          {selected.live && Date.parse(selected.live.publish) <= now && (
            <Link
              href={
                "/" +
                selected.live.locale +
                "/" +
                route +
                "/" +
                selected.live.slug
              }
            >
              View published notice ↗
            </Link>
          )}
          {edit ? (
            <Editor
              register={register}
              config={config}
              user={p.userId}
              resources={resources}
              access={access}
              record={selected}
            />
          ) : (
            <NoticeDetail n={selected.draft} now={now} preview />
          )}
          {!!versions.length && (
            <details className="pc-box">
              <summary>Revision history</summary>
              {versions.map((v) => (
                <details key={v.version}>
                  <summary>
                    v{v.version} · {v.action} · {v.draft.title}
                  </summary>
                  <p>{v.reason}</p>
                  <NoticeDetail n={v.draft} now={now} preview />
                </details>
              ))}
            </details>
          )}
        </div>
      ) : (
        <>
          {isDash && (
            <>
              <div className="pc-stats">
                {Object.entries(stats).map(([k, v]) => (
                  <article className="pc-box" key={k}>
                    {k}
                    <h2>{v}</h2>
                  </article>
                ))}
              </div>
              <div className="pc-grid">
                <section className="pc-box">
                  <h3>Upcoming deadlines</h3>
                  {active
                    .sort((a, b) => a.close.localeCompare(b.close))
                    .slice(0, 6)
                    .map((n) => (
                      <Link className="pc-file" key={n.id} href={url(n.id)}>
                        {when(n.close)} · {n.title}
                      </Link>
                    ))}
                  {!active.length && <p>No active deadlines.</p>}
                </section>
                <section className="pc-box">
                  <h3>Category distribution</h3>
                  {distribution.map((k) => (
                    <p key={k}>
                      {k} ·{" "}
                      {records.filter((r) => r.draft.category === k).length}
                    </p>
                  ))}
                  <h3>Published by month</h3>
                  {Array.from({ length: 4 }, (_, i) => {
                    const d = new Date(now + 10800000);
                    d.setUTCDate(1);
                    d.setUTCMonth(d.getUTCMonth() - i);
                    const m = d.toISOString().slice(0, 7);
                    const count = live.filter((n) =>
                      new Date(Date.parse(n.publish) + 10800000)
                        .toISOString()
                        .startsWith(m),
                    ).length;
                    return (
                      <label key={m}>
                        {m} · {count}
                        <progress value={count} max={live.length || 1} />
                      </label>
                    );
                  })}
                </section>
                <section className="pc-box">
                  <h3>Pending approval</h3>
                  {alerts.map((r) => (
                    <Link
                      className="pc-file"
                      key={r.draft.id}
                      href={url(r.draft.id)}
                    >
                      {r.draft.title}
                    </Link>
                  ))}
                  {!alerts.length && <p>Queue is clear.</p>}
                  {can("audit") && (
                    <>
                      <h3>Recent activity</h3>
                      {audit.map((a, i) => (
                        <p key={i}>
                          {a.actor?.name} · {a.action} ·{" "}
                          {when(a.createdAt.toISOString())}
                        </p>
                      ))}
                    </>
                  )}
                </section>
              </div>
            </>
          )}
          <section className="pc-box">
            <form className="pc-row">
              <input type="hidden" name="view" value={view || "all"} />
              <input
                name="q"
                aria-label="Filter notices"
                placeholder="Title, reference or category"
                defaultValue={q}
              />
              <button>Search</button>
            </form>
            {list.map(({ draft: n, stage, live }) => (
              <Link className="pc-record" href={url(n.id)} key={n.id}>
                <strong>{n.title}</strong>
                <small>
                  {n.ref} · {n.category}
                </small>
                <span>
                  {stage === "Scheduled" && Date.parse(n.publish) <= now
                    ? "Published"
                    : stage}
                </span>
                {live ? (
                  <Badge state={status(live, now)} />
                ) : (
                  <span>Private</span>
                )}
                <small>{when(n.close)}</small>
              </Link>
            ))}
            {!list.length && <p>No matching procurement notices.</p>}
          </section>
          {!!old.length && (!view || view === "all") && (
            <section className="pc-box">
              <h2>Existing CMS notices</h2>
              {old.map((n) =>
                p.permissions.has("cms:manage") ? (
                  <Link
                    className="pc-file"
                    key={n.id}
                    href={"/admin/cms/pages/" + n.id}
                  >
                    {n.title} · {n.status}
                  </Link>
                ) : (
                  <p key={n.id}>{n.title}</p>
                ),
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
