import "server-only";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { findCmsOrganizationId } from "@/features/cms/shared";
import type { Prisma } from "@/generated/prisma/client";
import { keyOf } from "./data";
export const root = "/supplier-portal",
  manage = "/admin/procurement/register";
export const kinds = [
  "Company",
  "Individual consultant",
  "Supplier",
  "Service provider",
  "Organization",
];
export const fields = [
  "Contact person",
  "Telephone",
  "Address",
  "Region",
  "Country",
  "Registration number",
  "TIN",
  "Specialization",
  "Category interests",
];
export const docs = [
  "Registration certificate",
  "Business license",
  "Tax clearance",
  "Professional qualifications",
  "References",
];
export async function supplier() {
  const u = (await auth())?.user;
  if (!u?.id || u.role !== "supplier") return null;
  return prisma.supplier.findFirst({
    where: {
      org: await findCmsOrganizationId(),
      id: u.id,
      version: u.sessionVersion ?? 0,
      verified: true,suspended:false,
    },
    select: {
      id: true,
      name: true,
      email: true,
      kind: true,
      profile: true,
      org: true,
    },
  });
}
export const templates: Record<string, string> = {
  Registration:
    "Supplier Account Registration Successful|Welcome {name}. Complete your profile. Registration does not confer prequalification.",
  Received:
    "Application Received – {title}|We received {reference} on {date}. This is not approval or award.",
  Clarification: "Additional Information Required – {reference}|{instructions}",
  Prequalified:
    "Supplier Prequalification Outcome – {category}|Approved for {category} through {deadline}. This does not guarantee a contract.",
  "Not prequalified":
    "Supplier Prequalification Outcome – {category}|Your application was unsuccessful. Please use the published contact for clarification.",
  Amendment:
    "Important Procurement Update – {reference}|Please review the amended notice for {title}.",
  Outcome:
    "Application outcome – {title}|Your application {reference} is now {status}.",
};
export async function notify(
  tx: Prisma.TransactionClient,
  org: string,
  id: string,
  event: string,
  kind: string,
  vars: Record<string, string>,
  caseId?: string,
) {
  const key = Object.hasOwn(templates, kind) ? kind : "Outcome";
  const custom = await tx.cmsSetting.findUnique({
    where: keyOf(org, "supply-template:" + key),
  });
  const organization = await tx.organization.findUniqueOrThrow({
    where: { id: org },
    select: { name: true },
  });
  vars = {
    organization: organization.name,
    status: kind,
    company: vars.name || "",
    contact: process.env.PROCUREMENT_CONTACT || "",
    ...vars,
  };
  const [subject, body] = String(custom?.value || templates[key])
    .split("|")
    .map((t) =>
      t.replace(/\{(\w+)\}/g, (_, k) =>
        Object.hasOwn(vars, k) ? vars[k] : "",
      ),
    );
  await tx.supplyMessage.create({
    data: { supplierId: id, caseId, event, kind, subject, body },
  });
}

export async function documentKinds(org: string, kind: string) {
  const rule = await prisma.cmsSetting.findUnique({
    where: keyOf(org, "supply-docs:" + kind),
  });
  return typeof rule?.value === "string" ? rule.value.split("\n") : docs;
}
