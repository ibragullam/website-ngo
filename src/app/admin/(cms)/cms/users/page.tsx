import { RecordsTable } from "@/components/ui/records-table";
import Link from "next/link";

import { CmsDeleteUserForm } from "@/components/cms/cms-forms";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;
const pageSize = 20;

export default async function CmsUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const principal = await requireCmsPermission("cms:users");
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 100) ?? "";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const where = {
    deletedAt: null,
    roleAssignments: {
      some: { role: { organizationId: principal.organizationId } },
    },
    ...(query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" as const } },
            { email: { contains: query, mode: "insensitive" as const } },
            { username: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { name: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        isActive: true,
        roleAssignments: {
          where: {
            role: {
              organizationId: principal.organizationId,
              name: { in: ["Super Admin", "Admin", "Editor"] },
              isSystem: true,
            },
          },
          select: { role: { select: { name: true } } },
        },
      },
    }),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">ACCESS CONTROL</p>
          <h1>Users</h1>
          <p>Manage CMS accounts, roles, and active status.</p>
        </div>
        <Link className="cms-button cms-button-primary" href="/admin/cms/users/new">Create user</Link>
      </div>
      <section className="cms-panel">
        <form className="cms-filter-bar" method="get">
          <label>
            <span className="sr-only">Search users</span>
            <input className="cms-input" defaultValue={query} name="q" placeholder="Search name, username, or email" />
          </label>
          <button className="cms-button cms-button-secondary" type="submit">Search</button>
        </form>
        {users.length ? (
          <div className="cms-table-wrap" tabIndex={0} role="region" aria-label="Scrollable records">
            <RecordsTable className="cms-table" columns={["User","Email","Role","Status","Actions"]}>
                {users.map((user) => {
                  const role = user.roleAssignments[0]?.role.name ?? "No CMS role";
                  return (
                    <tr key={user.id}>
                      <td>
                        <Link className="cms-table-title" href={`/admin/cms/users/${user.id}`}>
                          {user.name}
                        </Link>
                        <small>@{user.username ?? "username-not-set"}</small>
                      </td>
                      <td>{user.email}</td>
                      <td>{role}</td>
                      <td>
                        <span className={`cms-status ${user.isActive ? "cms-status-published" : "cms-status-archived"}`}>
                          {user.isActive ? "Active" : "Disabled"}
                        </span>
                      </td>
                      <td><CmsDeleteUserForm id={user.id} name={user.name} /></td>
                    </tr>
                  );
                })}
              </RecordsTable>
          </div>
        ) : (
          <p className="cms-empty-inline">No CMS users found.</p>
        )}
        {pageCount > 1 ? (
          <nav aria-label="User pages" className="cms-pagination">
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
