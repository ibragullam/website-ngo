"use client";

import { PasswordField } from "@/components/ui/password-field";

import { useActionState, useState } from "react";

import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = { error: null };

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const [identifier, setIdentifier] = useState("");
  const [state, action, pending] = useActionState(loginAction, initialState);

  return (
    <form aria-busy={pending} action={action} className="recruitment-login-form staff-signin">
      <label>
        Username or email
        <input
          autoComplete="username"
          name="identifier"
          minLength={3}
          maxLength={254}
          value={identifier}
          readOnly={pending}
          onChange={event=>setIdentifier(event.target.value)}
          autoCapitalize="none"
          spellCheck={false}
          required
          type="text"
        />
      </label>
      <label>
        Password
        <PasswordField
          autoComplete="current-password"
          name="password"
          readOnly={pending}
          maxLength={128}
          aria-describedby={state.error && !pending ? "login-error" : undefined}
          required
        />
      </label>
      <input name="callbackUrl" type="hidden" value={callbackUrl} />
      {state.error && !pending ? (
        <p id="login-error" className="recruitment-login-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <button aria-live="polite" disabled={pending} type="submit">
        {pending ? "Signing in…" : "Sign in"}
      </button>
      <details>
        <summary>Need help signing in?</summary>
        <p>Use your staff username or email. For a forgotten password or a change of role, contact your site administrator. Never share your password.</p>
      </details>
    </form>
  );
}
