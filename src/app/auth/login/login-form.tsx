"use client";

import { PasswordField } from "@/components/ui/password-field";

import { useActionState } from "react";

import { candidateLoginAction, type CandidateLoginState } from "./actions";

const initialState: CandidateLoginState = { error: null };

export function CandidateLoginForm({
  callbackUrl,
}: {
  callbackUrl: string;
}) {
  const [state, action, pending] = useActionState(candidateLoginAction, initialState);

  return (
    <form action={action} className="recruitment-login-form">
      <label>
        Email address
        <input autoComplete="username" name="email" required type="email" />
      </label>
      <label>
        Password
        <PasswordField autoComplete="current-password" name="password" required  />
      </label>
      <input name="callbackUrl" type="hidden" value={callbackUrl} />
      {state.error ? (
        <p aria-live="polite" className="recruitment-login-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button disabled={pending} type="submit">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
