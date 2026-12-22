import "server-only";
import {headers} from "next/headers";
import {safeStaffCallback} from "./staff-callback";
import {cache} from "react";
import { connection } from "next/server";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type CmsPrincipal = {
  userId: string;
  name: string;
  email: string;
  organizationId: string;
  organizationName: string;
  permissions: ReadonlySet<string>;
};

export const getStaffPrincipal=cache(async function getStaffPrincipal():Promise<CmsPrincipal|null>{
  await connection();
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || session.user.role !== "admin") return null;

  const user = await prisma.user.findFirst({
    where: { id: userId, isActive: true, deletedAt: null },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
  if (!user?.email) return null;

  const organizationSlug =
    process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan";
  const organization = await prisma.organization.findFirst({
    where: { slug: organizationSlug, deletedAt: null },
    select: { id: true, name: true },
  });
  if (!organization) return null;

  const assignments = await prisma.userRole.findMany({
    where: {
      userId,
      role: { organizationId: organization.id },
    },
    select: {
      role: {
        select: {
          permissions: {
            select: { permission: { select: { key: true } } },
          },
        },
      },
    },
  });
  const permissions = new Set(
    assignments.flatMap((assignment) =>
      assignment.role.permissions.map(({ permission }) => permission.key)
    )
  );


  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    organizationId: organization.id,
    organizationName: organization.name,
    permissions,
  };
});

export async function getCmsPrincipal(){
  const staff=await getStaffPrincipal();
  return staff?.permissions.has("cms:read")?staff:null;
}

export async function denyStaffAccess(target:string):Promise<never>{
  if((await auth())?.user)redirect("/admin/unauthorized");
  const destination = safeStaffCallback((await headers()).get("x-staff-return") ?? target);
  redirect("/admin/login?callbackUrl="+encodeURIComponent(destination));
}

export async function requireCmsPermission(
  permission: "cms:read" | "cms:manage" | "cms:users" | "cms:settings" = "cms:read"
): Promise<CmsPrincipal> {
  const principal = await getCmsPrincipal();
  if (!principal) {
    return denyStaffAccess("/admin");
  }
  if (!principal.permissions.has(permission)) redirect("/admin/unauthorized");
  return principal;
}
