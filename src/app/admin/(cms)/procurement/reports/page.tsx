import {recordAllowed} from "@/features/procurement/model";
import { requireProcurement } from "@/features/procurement/data";
import { status, type RecordState } from "@/features/procurement/model";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const instant = false;
export default async function ProcurementReports() {
  const { p, access } = await requireProcurement();
  const full = access.some((a) => ["decide", "audit", "intake"].includes(a));
  const financial = access.some((a) => ["decide", "audit"].includes(a));
  const org = p.organizationId;
  const summaries = full
    ? await Promise.all([
        prisma.supplyCase.groupBy({
          by: ["stage"],
          where: { supplier: { org } },
          _count: true,
        }),
        prisma.supplyMessage.groupBy({
          by: ["delivery"],
          where: { supplier: { org } },
          _count: true,
        }),
        financial
          ? prisma.supplyContract.groupBy({
              by: ["stage"],
              where: { org },
              _count: true,
            })
          : [],
      ])
    : null;
  const rows = await prisma.cmsSetting.findMany({
    where: {
      organizationId: p.organizationId,
      key: { startsWith: "proc-item:" },
    },
    select: { value: true },
  });
  const now = new Date().getTime();
  const records = rows.map((x) => x.value as unknown as RecordState).filter(r=>recordAllowed(access,r));
  const notices = records.flatMap((x) =>
    x.live && Date.parse(x.live.publish) <= now ? [x.live] : [],
  );
  const totals = new Map<string, number>();
  for (const n of notices) {
    const key = status(n, now);
    totals.set(key, (totals.get(key) || 0) + 1);
  }
  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">PROCUREMENT MANAGEMENT</p>
          <h1>Notice reports</h1>
          <p>
            {notices.length} published notices in the unified register ·{" "}
            {notices.reduce((sum, n) => sum + n.updates.length, 0)} published
            updates
          </p>
        </div>
        <Link
          className="cms-button cms-button-secondary"
          href="/admin/cms/procurement"
        >
          Manage notices
        </Link>
      </div>
      {summaries && (
        <section className="desk">
          <div className="charts">
            <article className="sheet stack">
              <h2>Application stages</h2>
              {summaries[0].map((r) => (
                <Link
                  className="line"
                  key={r.stage}
                  href={
                    "/admin/procurement/applications?status=" +
                    encodeURIComponent(r.stage)
                  }
                >
                  {r.stage}
                  <strong>{r._count}</strong>
                </Link>
              ))}
              <a download="suppliers.csv" href="/admin/procurement/register/export">
                Supplier register CSV
              </a>
            </article>
            <article className="sheet stack">
              <h2>Message delivery</h2>
              {summaries[1].map((r) => (
                <p className="line" key={r.delivery}>
                  {r.delivery}
                  <strong>{r._count}</strong>
                </p>
              ))}
              <Link href="/admin/procurement/communications">
                Delivery logs →
              </Link>
            </article>
            {financial && (
              <article className="sheet stack">
                <h2>Contracts</h2>
                {summaries[2].map((r) => (
                  <p className="line" key={r.stage}>
                    {r.stage}
                    <strong>{r._count}</strong>
                  </p>
                ))}
                <Link href="/admin/procurement/awards">
                  Contract register →
                </Link>
              </article>
            )}
          </div>
        </section>
      )}
      <div className="hub-panels">
        {Array.from(totals, ([name, total]) => (
          <section className="cms-panel" key={name}>
            <h2>{name}</h2>
            <strong>{total}</strong>
          </section>
        ))}
      </div>
      <section className="cms-panel">
        <h2>Public notices by category</h2>
        {!notices.length && <p>No published notices yet.</p>}
        {Array.from(new Set(notices.map((x) => x.category)), (category) => {
          const count = notices.filter((x) => x.category === category).length;
          return (
            <label className="hub-row" key={category}>
              {category}
              <progress value={count} max={notices.length} />
              {count}
            </label>
          );
        })}
      </section>
    </div>
  );
}
