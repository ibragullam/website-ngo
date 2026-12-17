import "server-only";

import bcrypt from "bcryptjs";

import { candidateRegistrationSchema } from "@/features/recruitment/validation";
import { prisma } from "@/lib/prisma";

export async function registerCandidate(input: unknown) {
  const parsed = candidateRegistrationSchema.parse(input);
  const passwordHash = await bcrypt.hash(parsed.password, 12);

  return prisma.candidate.create({
    data: {
      fullName: parsed.fullName,
      email: parsed.email,
      phone: parsed.phone || null,
      passwordHash,
    },
    select: { id: true, email: true },
  });
}
