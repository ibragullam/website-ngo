"use server";

import { AuthError } from "next-auth";
import { z } from "zod";

import { signIn } from "@/auth";

export type CandidateLoginState = { error: string | null };

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

function safeCallbackUrl(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/candidate/dashboard";
  return value === "/dashboard" || /^\/candidate\/(dashboard|applications|interviews|profile|settings|documents|saved-jobs|inbox)(\/[0-9a-f-]{36})?$/.test(value) ||
    /^\/(en|sw|fr)\/(?:work-with-us\/)?careers(?:\/[a-z0-9-]+(?:\/apply)?)?$/.test(value)
    ? value
    : "/candidate/dashboard";
}

export async function candidateLoginAction(
  _previous: CandidateLoginState,
  formData: FormData
): Promise<CandidateLoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Enter a valid email and password." };

  try {
    await signIn("candidate", {
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
      redirectTo: safeCallbackUrl(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Unable to sign in with those credentials." };
    }
    throw error;
  }

  return { error: null };
}
