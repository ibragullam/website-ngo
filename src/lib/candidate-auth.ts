import "server-only";
import { connection } from "next/server";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function getCandidatePrincipal() {
  await connection();
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "candidate") return null;

  return prisma.candidate.findUnique({
    where: { id: session.user.id,sessionVersion:session.user.sessionVersion??0 },
    select: { id: true, fullName: true, email: true, phone: true },
  });
}

export async function requireCandidate(callbackUrl = "/dashboard") {
  const candidate = await getCandidatePrincipal();
  if (!candidate) {
    redirect(`/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return candidate;
}
