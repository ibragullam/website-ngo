import { prisma } from "@/lib/prisma";
import { requireProcurement } from "@/features/procurement/data";
import { demoMode } from "@/config/demo";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ kind: string; id: string }> },
) {
  const { p, access } = await requireProcurement(),
    org = p.organizationId;
  const { kind, id } = await params;
  if (
    !(await demoMode()) ||
    !access.some((k) => ["audit", "decide"].includes(k))
  )
    return new Response(null, { status: 403 });
  const bytes =
    kind === "contract"
      ? (
          await prisma.supplyContract.findFirst({
            where: { org, id, application: { supplier: { org } } },
            select: { document: true },
          })
        )?.document
      : kind === "document"
        ? (
            await prisma.supplyDocument.findFirst({
              where: { id, supplier: { org } },
              select: { content: true },
            })
          )?.content
        : null;
  if (!bytes) return new Response(null, { status: 404 });
  await prisma.auditLog.create({
    data: {
      organizationId: org,
      actorId: p.userId,
      entityType: "supplier-register",
      action: "download-" + kind,
      entityId: id,
    },
  });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Disposition": "attachment; filename=private.pdf",
      "Content-Type": "application/octet-stream",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
