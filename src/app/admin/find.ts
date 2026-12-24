"use server";
import { getStaffPrincipal } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";
import { rights } from "@/features/procurement/data";
import { type RecordState, recordAllowed, admin } from "@/features/procurement/model";
export async function findRecords(term: string) {
  const p = await getStaffPrincipal();
  if (
    !p ||
    typeof term !== "string" ||
    term.trim().length < 2 ||
    term.length > 80
  )
    return [];
  const org = p.organizationId,
    contains = term.trim(),
    title = { contains, mode: "insensitive" as const };
  const result: { label: string; href: string }[] = [];
  if (p.permissions.has("cms:read")) {
    const pages = await prisma.cmsPage.findMany({
      where: { organizationId: org, deletedAt: null, title },
      take: 5,
      select: { title: true, id: true },
    });
    for (const row of pages)
      result.push({
        label: "Page · " + row.title,
        href: "/admin/cms/pages/" + row.id,
      });
    const access = await rights(p);
    if (access.includes("read")) {
      const rows = await prisma.cmsSetting.findMany({
        where: {
          organizationId: org,
          key: { startsWith: "proc-item:" },
          OR: ["title", "ref"].map((k) => ({
            value: {
              path: ["draft", k],
              string_contains: contains,
              mode: "insensitive" as const,
            },
          })),
        },
        take: 6,
        select: { value: true },
      });
      for (const r of rows) {
        if(!recordAllowed(access,r.value as unknown as RecordState))continue;
        const n = (r.value as unknown as RecordState).draft;
        result.push({
          label: n.ref + " · " + n.title,
          href: admin + "?id=" + n.id,
        });
      }
    }
    if (access.some((k) => ["decide", "intake", "audit"].includes(k))) {
      const rows = await prisma.supplier.findMany({
        where: { org, name: title },
        take: 5,
        select: { id: true, name: true },
      });
      for (const r of rows)
        result.push({
          label: "Supplier · " + r.name,
          href: "/admin/procurement/suppliers?id=" + r.id,
        });
    }
  }
  if (p.permissions.has("recruitment:read")) {
    const jobs = await prisma.recruitmentJob.findMany({
      where: {
        organizationId: org,
        deletedAt: null,
        OR: [{ title }, { jobCode: title }],
      },
      take: 5,
      select: { title: true, jobCode: true },
    });
    for (const r of jobs)
      result.push({
        label: r.jobCode + " · " + r.title,
        href: "/admin/recruitment/jobs?q=" + encodeURIComponent(r.title),
      });
  }
  return result;
}
