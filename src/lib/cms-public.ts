import "server-only";

import { findCmsOrganizationId } from "@/features/cms/shared";
import { prisma } from "@/lib/prisma";

export async function getPublicCmsSettings() {
  const organizationId = await findCmsOrganizationId();
  const settings = await prisma.cmsSetting.findMany({
    where: {
      organizationId,
      key: {
        in: [
          "websiteName",
          "logoMediaId",
          "maintenanceMode",
          "contactEmail",
          "contactPhone","officeLocation",
          "facebookUrl",
          "instagramUrl",
          "linkedinUrl",
          "newsSectionEnabled",
          "newsSectionTitle",
          "newsSectionCount",
        ],
      },
    },
    select: { key: true, value: true },
  });
  const values: Record<string, string> = {};
  for (const { key, value } of settings) {
    if (typeof value === "string") values[key] = value;
  }
  const logo = values.logoMediaId
    ? await prisma.cmsMedia.findFirst({
        where: {
          id: values.logoMediaId,
          organizationId,
          deletedAt: null,
        },
        select: { storageKey: true },
      })
    : null;

  return {
    websiteName: values.websiteName || "Hand in Hand Eastern Africa",
    logoUrl: logo ? `/uploads/cms/${logo.storageKey}` : undefined,
    maintenanceMode: values.maintenanceMode === "true",
    contactEmail: values.contactEmail || "",
    officeLocation:values.officeLocation||"",
    contactPhone: values.contactPhone || "",
    facebookUrl: values.facebookUrl || "",
    instagramUrl: values.instagramUrl || "",
    linkedinUrl: values.linkedinUrl || "",
    newsSectionEnabled: values.newsSectionEnabled !== "false",
    newsSectionTitle: values.newsSectionTitle || "",
    newsSectionCount: Math.min(
      10,
      Math.max(1, Number.parseInt(values.newsSectionCount || "7", 10) || 7)
    ),
  };
}
