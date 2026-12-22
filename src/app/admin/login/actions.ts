"use server";

import { logFailure } from "@/lib/operational-log";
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
      if (error.type === "CredentialsSignin") {
        return { error: "Check your username and password. If you have tried several times, wait 15 minutes before trying again." };
      }
      logFailure("staff.sign_in.unavailable", error);
      return { error: "Sign-in is temporarily unavailable. Please try again shortly." };
    }
    throw error;
  }

  return { error: null };
}
