import { hosted } from "@/config/runtime";
import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { authConfig } from "@/auth.config";
import {
  allowRecruitmentAttempt,
  resetRecruitmentAttempts,
} from "@/features/recruitment/rate-limit";
import { prisma } from "@/lib/prisma";

const credentialsSchema = z.object({
  identifier: z.string().trim().min(3).max(254),
  password: z.string().min(1).max(128),
});
const candidateCredentialsSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  ...(hosted(process.env) ? {useSecureCookies: true} : {}),
  providers: [
    Credentials({
      name: "Email and password",
      credentials: {
        identifier: { label: "Username or email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const identifier = parsed.data.identifier.toLowerCase();
        if (
          !(await allowRecruitmentAttempt(
            "staff-login",
            identifier,
            10,
            15 * 60 * 1000
          ))
        ) {
          return null;
        }

        const user = await prisma.user.findFirst({
          where: {
            OR: [{ email: identifier }, { username: identifier }],
          },
          select: {
            id: true,
            name: true,
            email: true,
            passwordHash: true,
            isActive: true,
            deletedAt: true,
          },
        });

        if (!user || !user.isActive || user.deletedAt) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        await resetRecruitmentAttempts("staff-login", identifier);
        return { id: user.id, name: user.name, email: user.email, role: "admin" };
      },
    }),
    Credentials({
      id: "candidate",
      name: "Candidate email and password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = candidateCredentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase();
        if (
          !(await allowRecruitmentAttempt(
            "candidate-login",
            email,
            10,
            15 * 60 * 1000
          ))
        ) {
          return null;
        }

        const candidate = await prisma.candidate.findUnique({
          where: { email },
          select: { id: true, fullName: true, email: true, sessionVersion:true, passwordHash: true },
        });
        if (!candidate) return null;

        const valid = await bcrypt.compare(parsed.data.password, candidate.passwordHash);
        if (!valid) return null;

        await resetRecruitmentAttempts("candidate-login", email);
        return {
          id: candidate.id,sessionVersion:candidate.sessionVersion,
          name: candidate.fullName,
          email: candidate.email,
          role: "candidate",
        };
      },
    }),
  ],
});
