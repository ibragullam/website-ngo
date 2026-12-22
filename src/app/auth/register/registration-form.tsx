"use client";

import { PasswordField } from "@/components/ui/password-field";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { candidateRegistrationFormSchema } from "@/features/recruitment/validation";

type RegistrationInput = z.input<typeof candidateRegistrationFormSchema>;
type RegistrationOutput = z.output<typeof candidateRegistrationFormSchema>;

export function CandidateRegistrationForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationInput, undefined, RegistrationOutput>({
    resolver: zodResolver(candidateRegistrationFormSchema),
    defaultValues: { fullName: "", email: "", phone: "", password: "", confirmPassword: "" },
  });

  const submit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const errorMessage =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Could not create your account.";
        setServerError(errorMessage);
        return;
      }
      router.replace(`/auth/login?registered=1&callbackUrl=${encodeURIComponent(callbackUrl)}`);
    } catch {
      setServerError("The registration request failed. Check your connection and try again.");
    }
  });

  return (
    <form className="recruitment-login-form" onSubmit={submit}>
      <label>
        Full name
        <input autoComplete="name" {...register("fullName")} />
        {errors.fullName ? <small role="alert">{errors.fullName.message}</small> : null}
      </label>
      <label>
        Email address
        <input autoComplete="email" type="email" {...register("email")} />
        {errors.email ? <small role="alert">{errors.email.message}</small> : null}
      </label>
      <label>
        Phone (optional)
        <input autoComplete="tel" type="tel" {...register("phone")} />
        {errors.phone ? <small role="alert">{errors.phone.message}</small> : null}
      </label>
      <label>
        Password (12 to 128 characters)
        <PasswordField autoComplete="new-password"  {...register("password")} />
        {errors.password ? <small role="alert">{errors.password.message}</small> : null}
      </label>
      <label>
        Confirm password
        <PasswordField autoComplete="new-password"  {...register("confirmPassword")} />
        {errors.confirmPassword ? <small role="alert">{errors.confirmPassword.message}</small> : null}
      </label>
      {serverError ? <p aria-live="polite" className="recruitment-login-error" role="alert">{serverError}</p> : null}
      <button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
