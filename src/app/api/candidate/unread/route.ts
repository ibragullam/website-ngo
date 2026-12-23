import { getCandidatePrincipal } from "@/lib/candidate-auth";
import { prisma } from "@/lib/prisma";
import { owned, visible } from "@/features/portal/service";
export async function GET() {
  const c = await getCandidatePrincipal();
  if (!c) return new Response(null, { status: 401 });
  return Response.json(
    await prisma.candidateMessage.count({
      where: {
        ...visible(),
        application: owned(c.id),
        archived: false,
        readAt: null,
      },
    }),
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
