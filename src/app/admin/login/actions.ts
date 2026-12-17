"use server";

import { AuthError } from "next-auth";
import { z } from "zod";

import {safeStaffCallback} from "@/lib/staff-routing";
import { signIn } from "@/auth";

export type LoginState = { error: string | null };

const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(254),
  password: z.string().min(1).max(128),
});

export async function loginAction(
  _previous: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Enter a valid username or email and password." };

  try {
    await signIn("credentials", {
      identifier: parsed.data.identifier.toLowerCase(),
      password: parsed.data.password,
      redirectTo: safeStaffCallback(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Unable to sign in with those credentials." };
    }
    throw error;
  }

  return { error: null };
}
