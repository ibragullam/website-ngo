import { applicationFilter } from "@/features/recruitment/data";
import { NextResponse } from "next/server";

import { applicationStatusValues, jobIdSchema } from "@/features/recruitment/validation";
import { getRecruitmentApiPrincipal } from "@/lib/recruitment-api";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { principal, response } = await getRecruitmentApiPrincipal("read");
  if (!principal) {
    return response ?? NextResponse.json({ error: "Recruitment access required." }, { status: 401 });
  }

  const searchParams = new URL(request.url).searchParams;
  const rawStatus = searchParams.get("status") || "";
  const status = applicationStatusValues.find((value) => value === rawStatus);
  const rawJobId = searchParams.get("jobId") || "";
  const parsedJobId = rawJobId ? jobIdSchema.safeParse(rawJobId) : null;
  if (parsedJobId && !parsedJobId.success) {
    return NextResponse.json({ error: "Invalid job filter." }, { status: 400 });
  }

  if (rawStatus && !status) return Response.json({ error: "Invalid stage." }, { status: 400 });
  const where = applicationFilter(principal.organizationId, status, searchParams.get("q") ?? "", parsedJobId?.data);
  const applications = await prisma.recruitmentApplication.findMany({
    where,
    select: {
      id: true,
      candidateName: true,
      email: true,
      status: true,
      aiScore: true,
      submittedAt: true,
      job: { select: { id: true, jobCode: true, title: true } },
    },
    orderBy: { submittedAt: "desc" },
    take: 500,
  });
  return NextResponse.json(applications);
}
