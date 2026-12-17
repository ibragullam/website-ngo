import "server-only";
import { createHmac } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { jobAlertsAvailable } from "@/lib/mailer";
import { activeJobs } from "./data";

export function alertToken(candidateId: string, organizationId: string, since: Date) {
  const data = [candidateId, organizationId, since.getTime()].join(".");
  return data + "." + createHmac("sha256", process.env.JOB_ALERT_SECRET!.trim()).update(data).digest("hex");
}

export async function alertState(candidateId?: string) {
  const current = candidateId && await prisma.candidateJobAlert.findFirst({
    where: { candidateId, organization: activeJobs().organization, enabled: true }, select: { enabled: true },
  });
  return { enabled: !!current, available: jobAlertsAvailable() };
}
