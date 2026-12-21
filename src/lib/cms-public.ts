import {cache} from "react";
import {contactSchema,defaults,location} from "@/features/contact/model";
import "server-only";

import { findCmsOrganizationId } from "@/features/cms/shared";
import { prisma } from "@/lib/prisma";

export const getPublicCmsSettings=cache(async function getPublicCmsSettings() {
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
          "contactPhone","officeLocation","contact-profile",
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
  const profile=settings.find(s=>s.key==="contact-profile")?.value;
  const contact=contactSchema.safeParse({...defaults,...(profile&&typeof profile==="object"?profile:{}),phone:values.contactPhone||defaults.phone,email:values.contactEmail||defaults.email}).data??defaults;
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
    contact,
    websiteName: values.websiteName || "Hand in Hand Eastern Africa",
    logoUrl: logo ? `/uploads/cms/${logo.storageKey}` : undefined,
    maintenanceMode: values.maintenanceMode === "true",
    contactEmail:contact.email,
    officeLocation:location(contact),
    contactPhone:contact.phone,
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
});
