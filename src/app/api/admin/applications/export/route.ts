import { applicationFilter } from "@/features/recruitment/data";
import { applicationStatusValues, jobIdSchema } from "@/features/recruitment/validation";
import { getRecruitmentApiPrincipal } from "@/lib/recruitment-api";
import { prisma } from "@/lib/prisma";

function csvCell(value: string | number) {
  const text = String(value);
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const { principal, response } = await getRecruitmentApiPrincipal("read");
  if (!principal) {
    return response ?? Response.json({ error: "Recruitment access required." }, { status: 401 });
  }

  const searchParams = new URL(request.url).searchParams;
  const rawStatus = searchParams.get("status") || "";
  const status = applicationStatusValues.find((value) => value === rawStatus);
  const rawJobId = searchParams.get("jobId") || "";
  const parsedJobId = rawJobId ? jobIdSchema.safeParse(rawJobId) : null;
  if (parsedJobId && !parsedJobId.success) {
    return Response.json({ error: "Invalid job filter." }, { status: 400 });
  }

  if (rawStatus && !status) return Response.json({ error: "Invalid stage." }, { status: 400 });
  const where = applicationFilter(principal.organizationId, status, searchParams.get("q") ?? "", parsedJobId?.data);

  const encoder = new TextEncoder();
  let cursor: { id: string } | undefined;
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode("\uFEFF" +
        ["Candidate", "Email", "Job", "Job code", "Applied at", "AI score", "Status"].map(csvCell).join(",")));
    },
    async pull(controller) {
      const batch = await prisma.recruitmentApplication.findMany({
        where,
        select: {
          id: true, candidateName: true, email: true, submittedAt: true,
          aiScore: true, status: true, job: { select: { jobCode: true, title: true } },
        },
        orderBy: [{ submittedAt: "desc" }, { id: "desc" }],
        ...(cursor ? { cursor, skip: 1 } : {}),
        take: 500,
      });
      if (batch.length) {
        cursor = { id: batch[batch.length - 1].id };
        controller.enqueue(encoder.encode(batch.map((row) => "\r\n" + [
          row.candidateName, row.email, row.job.title, row.job.jobCode, row.submittedAt.toISOString(),
          row.aiScore ?? "", row.status,
        ].map(csvCell).join(",")).join("")));
      }
      if (batch.length < 500) controller.close();
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="applications.csv"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
