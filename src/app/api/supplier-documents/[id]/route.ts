import { supplier } from "@/features/procurement/supply";
import { demoMode } from "@/config/demo";
import { prisma } from "@/lib/prisma";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await supplier();
  if (!user || !(await demoMode())) return new Response(null, { status: 404 });
  const row = await prisma.supplyDocument.findFirst({
    where: { id: (await params).id, supplierId: user.id },
  });
  return row
    ? new Response(new Uint8Array(row.content), {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": "attachment; filename=certificate.pdf",
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      })
    : new Response(null, { status: 404 });
}
