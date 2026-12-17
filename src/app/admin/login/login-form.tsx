"use client";

import { PasswordField } from "@/components/ui/password-field";

import { useActionState } from "react";

import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = { error: null };

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <form action={action} className="recruitment-login-form">
      <label>
        Username or email
        <input
          autoComplete="username"
          name="identifier"
          required
          type="text"
        />
      </label>
      <label>
        Password
        <PasswordField
          autoComplete="current-password"
          name="password"
          required
          
        />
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
