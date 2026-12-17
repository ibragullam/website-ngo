"use server";

import { signOut } from "@/auth";

export async function candidateSignOut() {
  await signOut({ redirectTo: "/auth/login" });
}
