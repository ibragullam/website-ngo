import {pagePath} from "@/lib/navigation";
import { RecordsTable } from "@/components/ui/records-table";
import Link from "next/link";

import { CmsConfirmButton } from "@/components/cms/cms-forms";
import { deleteCmsPage } from "@/features/cms/content-actions";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;
const pageSize = 20;

export default async function CmsPagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const principal = await requireCmsPermission("cms:read");
  const manage=principal.permissions.has("cms:manage");
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 100) ?? "";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const where = {
    organizationId: principal.organizationId,
    deletedAt: null,
    ...(query
      ? {
          OR: [
            { title: { contains: query, mode: "insensitive" as const } },
            { slug: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [total, pages] = await Promise.all([
    prisma.cmsPage.count({ where }),
    prisma.cmsPage.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        title: true,
        slug: true,
        locale: true,
        status: true,
        updatedAt: true,
        author: { select: { name: true } },
      },
    }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">SITE CONTENT</p>
          <h1>Pages</h1>
          <p>Create public pages with localized content and search metadata.</p>
        </div>
        {manage&&<Link className="cms-button cms-button-primary" href="/admin/cms/pages/new">New page</Link>}
      </div>
      <section className="cms-panel">
        <form className="cms-filter-bar" method="get">
          <label>
            <span className="sr-only">Search pages</span>
            <input
              className="cms-input"
              defaultValue={query}
              name="q"
              placeholder="Search title or slug"
            />
          </label>
          <button className="cms-button cms-button-secondary" type="submit">Search</button>
        </form>
        {pages.length ? (
          <div className="cms-table-wrap" tabIndex={0} role="region" aria-label="Scrollable records">
            <RecordsTable className="cms-table" columns={["Page","Language","Status","Author","Last updated","Actions"]}>
                {pages.map((page) => (
                  <tr key={page.id}>
                    <td>
                      {manage?<Link className="cms-table-title" href={`/admin/cms/pages/${page.id}`}>
                        {page.title}
                      </Link>:<strong>{page.title}</strong>}
                      <small>/{page.locale}/{pagePath(page.slug)}</small>
                    </td>
                    <td>{page.locale.toUpperCase()}</td>
                    <td><span className={`cms-status cms-status-${page.status.toLowerCase()}`}>{page.status}</span></td>
                    <td>{page.author.name}</td>
                    <td data-sort={page.updatedAt.toISOString()}>{page.updatedAt.toLocaleDateString()}</td>
                    <td>
                      {manage?<form action={deleteCmsPage}>
                        <input name="id" type="hidden" value={page.id} />
                        <CmsConfirmButton message={`Delete “${page.title}”?`}>Delete</CmsConfirmButton>
                      </form>:<span>Read only</span>}
                    </td>
                  </tr>
                ))}
              </RecordsTable>
          </div>
        ) : (
          <p className="cms-empty-inline">No pages found.</p>
        )}
        {pageCount > 1 ? (
          <nav aria-label="Page list pagination" className="cms-pagination">
            <span>Page {page} of {pageCount}</span>
            <div>
              {page > 1 ? (
                <Link href={`?q=${encodeURIComponent(query)}&page=${page - 1}`}>Previous</Link>
              ) : null}
              {page < pageCount ? (
                <Link href={`?q=${encodeURIComponent(query)}&page=${page + 1}`}>Next</Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
