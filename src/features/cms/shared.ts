import "server-only";

import { Prisma } from "@/generated/prisma/client";

import type { CmsPrincipal } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";
import type { CmsActionState } from "./action-state";

export type { CmsActionState } from "./action-state";

export const initialCmsActionState: CmsActionState = { error: null };

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180);
}

export async function writeCmsAudit(
  transaction: Prisma.TransactionClient,
  principal: CmsPrincipal,
  action: string,
  entityType: string,
  entityId: string
) {
  await transaction.auditLog.create({
    data: {
      organizationId: principal.organizationId,
      actorId: principal.userId,
      action,
      entityType: `cms.${entityType}`,
      entityId,
    },
  });
}

export function uniqueTagNames(value: string) {
  const tags = new Map<string, string>();
  for (const rawName of value.split(",")) {
    const name = rawName.trim().slice(0, 60);
    const slug = slugify(name);
    if (slug && !tags.has(slug)) tags.set(slug, name);
  }
  return [...tags].slice(0, 20).map(([slug, name]) => ({ slug, name }));
}

export async function findCmsOrganizationId() {
  const slug =
    process.env.RECRUITMENT_ORGANIZATION_SLUG?.trim() || "chigaitan";
  const organization = await prisma.organization.findFirst({
    where: { slug, deletedAt: null },
    select: { id: true },
  });
  if (!organization) throw new Error("CMS organization was not found.");
  return organization.id;
}

export function isUniqueConstraintError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}
