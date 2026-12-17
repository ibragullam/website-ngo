import { logFailure } from "@/lib/operational-log";
import { timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const seedSchema = z.object({
  secret: z.string().min(1).max(500),
  username: z.string().trim().email().max(254),
  password: z.string().min(14).max(128),
});

function matchesSecret(received: string, expected: string) {
  const receivedBytes = Buffer.from(received);
  const expectedBytes = Buffer.from(expected);
  return (
    receivedBytes.length === expectedBytes.length &&
    timingSafeEqual(receivedBytes, expectedBytes)
  );
}

export async function POST(request: Request) {
  const expectedSecret = process.env.ADMIN_SECRET;
  if (!expectedSecret) {
    return NextResponse.json({ error: "Admin bootstrap is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Provide valid JSON." }, { status: 400 });
  }
  const parsed = seedSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide a valid email address and a password of at least 14 characters." },
      { status: 400 }
    );
  }
  if (!matchesSecret(parsed.data.secret, expectedSecret)) {
    return NextResponse.json({ error: "Invalid bootstrap secret." }, { status: 403 });
  }

  const email = parsed.data.username.toLowerCase();
  const organizationSlug = process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan";
  const organizationName =
    process.env.RECRUITMENT_ORGANIZATION_NAME?.trim() || "Hand in Hand Eastern Africa";
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);

  try {
    const organization = await prisma.organization.findFirst({
      where: { slug: organizationSlug, deletedAt: null },
      select: { id: true },
    });
    if (organization) {
      const existingManager = await prisma.userRole.findFirst({
        where: {
          role: {
            organizationId: organization.id,
            permissions: {
              some: { permission: { key: "recruitment:manage" } },
            },
          },
        },
        select: { userId: true },
      });
      if (existingManager) {
        return NextResponse.json(
          { error: "Admin bootstrap is already complete." },
          { status: 409 }
        );
      }
    }

    const result = await prisma.$transaction(async (transaction) => {
      const organization = await transaction.organization.upsert({
        where: { slug: organizationSlug },
        update: {},
        create: { name: organizationName, slug: organizationSlug },
        select: { id: true },
      });
      const permissionNames = [
        ["recruitment:read", "View recruitment jobs and applications"],
        ["recruitment:manage", "Manage recruitment jobs and applications"],
        ["cms:read", "View CMS content and media"],
        ["cms:manage", "Create and edit CMS content and media"],
        ["cms:users", "Manage CMS user accounts and role assignments"],
        ["cms:settings", "Manage CMS website settings"],
        ["users:manage", "Manage users, roles, and permissions"],
        ["audit:read", "View organization audit history"],
      ] as const;
      const permissions = await Promise.all(
        permissionNames.map(([key, description]) =>
          transaction.permission.upsert({
            where: { key },
            update: { description },
            create: { key, description },
            select: { id: true },
          })
        )
      );
      const role = await transaction.role.upsert({
        where: {
          organizationId_name: {
            organizationId: organization.id,
            name: "Recruitment Manager",
          },
        },
        update: {},
        create: {
          organizationId: organization.id,
          name: "Recruitment Manager",
          description: "Manage job postings and candidate applications.",
        },
        select: { id: true },
      });
      await Promise.all(
        permissions.map((permission) =>
          transaction.rolePermission.upsert({
            where: {
              roleId_permissionId: { roleId: role.id, permissionId: permission.id },
            },
            update: {},
            create: { roleId: role.id, permissionId: permission.id },
          })
        )
      );
      const superAdminRole = await transaction.role.upsert({
        where: {
          organizationId_name: {
            organizationId: organization.id,
            name: "Super Admin",
          },
        },
        update: {
          description: "Full access to CMS content, users, settings, and recruitment.",
          isSystem: true,
        },
        create: {
          organizationId: organization.id,
          name: "Super Admin",
          description: "Full access to CMS content, users, settings, and recruitment.",
          isSystem: true,
        },
        select: { id: true },
      });
      await Promise.all(
        permissions.map((permission) =>
          transaction.rolePermission.upsert({
            where: {
              roleId_permissionId: {
                roleId: superAdminRole.id,
                permissionId: permission.id,
              },
            },
            update: {},
            create: {
              roleId: superAdminRole.id,
              permissionId: permission.id,
            },
          })
        )
      );

      const user = await transaction.user.upsert({
        where: { email },
        update: {
          name: email,
          passwordHash,
          isActive: true,
          deletedAt: null,
        },
        create: {
          email,
          name: email,
          passwordHash,
        },
        select: { id: true, email: true },
      });
      await transaction.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: role.id } },
        update: {},
        create: { userId: user.id, roleId: role.id },
      });
      await transaction.userRole.upsert({
        where: {
          userId_roleId: { userId: user.id, roleId: superAdminRole.id },
        },
        update: {},
        create: { userId: user.id, roleId: superAdminRole.id },
      });
      return user;
    });

    return NextResponse.json(
      { id: result.id, email: result.email },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "The admin account could not be created." }, { status: 409 });
    }
    logFailure("Admin bootstrap failed.", error);
    return NextResponse.json({ error: "Admin bootstrap failed." }, { status: 500 });
  }
}
