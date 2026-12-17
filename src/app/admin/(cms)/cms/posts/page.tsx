import { RecordsTable } from "@/components/ui/records-table";
import Link from "next/link";

import { CmsConfirmButton } from "@/components/cms/cms-forms";
import { deleteCmsPost } from "@/features/cms/content-actions";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;
const pageSize = 20;
const statuses = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;

export default async function CmsPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const principal = await requireCmsPermission("cms:read");
  const manage=principal.permissions.has("cms:manage");
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 100) ?? "";
  const status = statuses.includes(params.status as (typeof statuses)[number])
    ? (params.status as (typeof statuses)[number])
    : undefined;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const where = {
    organizationId: principal.organizationId,
    deletedAt: null,
    ...(status ? { status } : {}),
    ...(query
      ? {
          OR: [
            { title: { contains: query, mode: "insensitive" as const } },
            { slug: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [total, posts] = await Promise.all([
    prisma.cmsPost.count({ where }),
    prisma.cmsPost.findMany({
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
          <p className="cms-eyebrow">PUBLISHING</p>
          <h1>Posts</h1>
          <p>Create, edit, and publish news and updates.</p>
        </div>
        {manage&&<Link className="cms-button cms-button-primary" href="/admin/cms/posts/new">
          New post
        </Link>}
      </div>
      <section className="cms-panel">
        <form className="cms-filter-bar" method="get">
          <label>
            <span className="sr-only">Search posts</span>
            <input
              className="cms-input"
              defaultValue={query}
              maxLength={100}
              name="q"
              placeholder="Search title or slug"
            />
          </label>
          <select aria-label="Post status" className="cms-input" defaultValue={status ?? ""} name="status">
            <option value="">All statuses</option>
            {statuses.map((value) => (
              <option key={value} value={value}>{value.toLowerCase()}</option>
            ))}
          </select>
          <button className="cms-button cms-button-secondary" type="submit">Filter</button>
        </form>
        {posts.length ? (
          <div className="cms-table-wrap" tabIndex={0} role="region" aria-label="Scrollable records">
            <RecordsTable className="cms-table" columns={["Title","Language","Status","Author","Last updated","Actions"]}>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      {manage?<Link className="cms-table-title" href={`/admin/cms/posts/${post.id}`}>
                        {post.title}
                      </Link>:<strong>{post.title}</strong>}
                      <small>/{post.locale}/media/news/{post.slug}</small>
                    </td>
                    <td>{post.locale.toUpperCase()}</td>
                    <td><span className={`cms-status cms-status-${post.status.toLowerCase()}`}>{post.status}</span></td>
                    <td>{post.author.name}</td>
                    <td data-sort={post.updatedAt.toISOString()}>{post.updatedAt.toLocaleDateString()}</td>
                    <td>
                      {manage?<form action={deleteCmsPost}>
                        <input name="id" type="hidden" value={post.id} />
                        <CmsConfirmButton message={`Delete “${post.title}”?`}>
                          Delete
                        </CmsConfirmButton>
                      </form>:<span>Read only</span>}
                    </td>
                  </tr>
                ))}
              </RecordsTable>
          </div>
        ) : (
          <p className="cms-empty-inline">No posts match your filters.</p>
        )}
        {pageCount > 1 ? (
          <nav aria-label="Post pages" className="cms-pagination">
            <span>Page {page} of {pageCount}</span>
            <div>
              {page > 1 ? (
                <Link href={`?q=${encodeURIComponent(query)}&status=${status ?? ""}&page=${page - 1}`}>Previous</Link>
              ) : null}
              {page < pageCount ? (
                <Link href={`?q=${encodeURIComponent(query)}&status=${status ?? ""}&page=${page + 1}`}>Next</Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
