import Link from "next/link";
import { notFound } from "next/navigation";

import { CmsUserForm } from "@/components/cms/cms-forms";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function EditCmsUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const principal = await requireCmsPermission("cms:users");
  const { id } = await params;
  const user = await prisma.user.findFirst({
    where: {
      id,
      deletedAt: null,
      roleAssignments: {
        some: { role: { organizationId: principal.organizationId } },
      },
    },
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
  });
  if (!user) notFound();

  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">ACCESS CONTROL</p>
          <h1>Edit user</h1>
          <p>Change this account’s details, password, role, or status.</p>
        </div>
        <Link className="cms-button cms-button-secondary" href="/admin/cms/users">Back to users</Link>
      </div>
      <section className="cms-panel">
        <CmsUserForm
          values={{
            id: user.id,
            name: user.name,
            username: user.username,
            email: user.email,
            isActive: user.isActive,
            roleName: user.roleAssignments[0]?.role.name,
          }}
        />
      </section>
    </div>
  );
}
