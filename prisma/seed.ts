import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL must be set before running the seed.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const permissions = [
  ["organization:read", "View organization settings and profile"],
  ["organization:manage", "Update organization settings and profile"],
  ["projects:read", "View projects, activities, and budgets"],
  ["projects:manage", "Create and update projects and activities"],
  ["beneficiaries:read", "View beneficiary records"],
  ["beneficiaries:manage", "Create and update beneficiary records"],
  ["donors:read", "View donor and donation records"],
  ["donors:manage", "Create and update donor and donation records"],
  ["finance:read", "View financial records and reports"],
  ["finance:manage", "Create and manage financial records"],
  ["people:read", "View employee and volunteer records"],
  ["people:manage", "Manage employee and volunteer records"],
  ["documents:read", "View permitted organization documents"],
  ["documents:manage", "Upload and manage organization documents"],
  ["users:manage", "Manage users, roles, and permissions"],
  ["audit:read", "View organization audit history"],
  ["recruitment:read", "View recruitment jobs and applications"],
  ["recruitment:manage", "Manage recruitment jobs and review applications"],
  ["cms:read", "View CMS content and media"],
  ["cms:manage", "Create and edit CMS content and media"],
  ["cms:users", "Manage CMS user accounts and role assignments"],
  ["cms:settings", "Manage CMS website settings"],
] as const;

async function main() {
  for (const [key, description] of permissions) {
    await prisma.permission.upsert({
      where: { key },
      update: { description },
      create: { key, description },
    });
  }

  const organizationName =
    process.env.RECRUITMENT_ORGANIZATION_NAME?.trim() || "Hand in Hand Eastern Africa";
  const organizationSlug =
    process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan";
  const organization = await prisma.organization.upsert({
    where: { slug: organizationSlug },
    update: {},
    create: { name: organizationName, slug: organizationSlug },
  });

  const role = await prisma.role.upsert({
    where: {
      organizationId_name: {
        organizationId: organization.id,
        name: "Recruitment Manager",
      },
    },
    update: { description: "Manage job postings and candidate applications." },
    create: {
      organizationId: organization.id,
      name: "Recruitment Manager",
      description: "Manage job postings and candidate applications.",
    },
  });

  const recruitmentPermissions = await prisma.permission.findMany({
    where: { key: { in: ["recruitment:read", "recruitment:manage"] } },
    select: { id: true },
  });
  for (const permission of recruitmentPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: role.id,
          permissionId: permission.id,
        },
      },
      update: {},
      create: { roleId: role.id, permissionId: permission.id },
    });
  }

  const cmsRoles = [
    {
      name: "Super Admin",
      description: "Full access to CMS content, users, settings, and recruitment.",
      permissions: [
        "cms:read",
        "cms:manage",
        "cms:users",
        "cms:settings",
        "recruitment:read",
        "recruitment:manage",
        "users:manage",
        "audit:read",
      ],
    },
    {
      name: "Admin",
      description: "Manage CMS content, media, and website settings.",
      permissions: ["cms:read", "cms:manage", "cms:settings"],
    },
    {
      name: "Editor",
      description: "Create and publish CMS content and manage media.",
      permissions: ["cms:read", "cms:manage"],
    },
  ] as const;

  for (const cmsRole of cmsRoles) {
    const role = await prisma.role.upsert({
      where: {
        organizationId_name: { organizationId: organization.id, name: cmsRole.name },
      },
      update: {
        description: cmsRole.description,
        isSystem: true,
      },
      create: {
        organizationId: organization.id,
        name: cmsRole.name,
        description: cmsRole.description,
        isSystem: true,
      },
    });
    const rolePermissions = await prisma.permission.findMany({
      where: { key: { in: [...cmsRole.permissions] } },
      select: { id: true },
    });
    for (const permission of rolePermissions) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permission.id,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permission.id,
        },
      });
    }
  }

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if ((email && !password) || (!email && password)) {
    throw new Error(
      "Set both SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to seed the recruitment administrator."
    );
  }

  if (email && password) {
    if (password.length < 14) {
      throw new Error("SEED_ADMIN_PASSWORD must be at least 14 characters.");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        name: process.env.SEED_ADMIN_NAME?.trim() || "Recruitment Administrator",
        passwordHash,
        isActive: true,
        deletedAt: null,
      },
      create: {
        email,
        name: process.env.SEED_ADMIN_NAME?.trim() || "Recruitment Administrator",
        passwordHash,
      },
    });

    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id },
    });
    const superAdminRole = await prisma.role.findUniqueOrThrow({
      where: {
        organizationId_name: {
          organizationId: organization.id,
          name: "Super Admin",
        },
      },
      select: { id: true },
    });
    await prisma.userRole.upsert({
      where: {
        userId_roleId: { userId: user.id, roleId: superAdminRole.id },
      },
      update: {},
      create: { userId: user.id, roleId: superAdminRole.id },
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error("Failed to seed the permission catalogue.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
