import { requireProcurement } from "@/features/procurement/data";
import { prisma } from "@/lib/prisma";
export async function GET() {
  const { p, access } = await requireProcurement();
  if (!access.some((v) => ["intake", "audit", "decide"].includes(v)))
    return new Response(null, { status: 403 });
  const org = p.organizationId;
  const people = await prisma.supplier.findMany({
    where: { org },
    select: {
      name: true,
      email: true,
      verified: true,
      cases: { where: { category: { org } }, include: { category: true } },
    },
  });
  const rows = [
    [
      "Supplier",
      "Email",
      "Verified",
      "Reference",
      "Workflow",
      "Notice",
      "Category",
      "Status",
      "Valid through",
      "Recorded",
    ],
  ];
  for (const s of people)
    for (const c of s.cases.length ? s.cases : [null])
      rows.push([
        s.name,
        s.email,
        String(s.verified),
        c?.id || "",
        c?.workflow || "",
        c?.title || "",
        c?.category.code || "",
        c?.stage || "",
        c?.until?.toISOString() || "",
        c?.created.toISOString() || "",
      ]);
  await prisma.auditLog.create({
    data: {
      organizationId: org,
      actorId: p.userId,
      action: "export",
      entityType: "supplier-register",
    },
  });
  return new Response(
    rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' +
              (/^\s*[=+@-]/.test(v) ? "'" : "") +
              v.replaceAll('"', '""') +
              '"',
          )
          .join(","),
      )
      .join("\r\n"),
    {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=suppliers.csv",
        "Cache-Control": "private, no-store",
      },
    },
  );
}
