import { AccessPanel } from "@/components/ui/access-panel";
import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { CandidateLoginForm } from "./login-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Job seeker sign in",
  robots: { index: false, follow: false },
};

function safeCallbackUrl(value: string | string[] | undefined) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return "/dashboard";
  }
  return value === "/dashboard" ||
    /^\/(en|sw|fr)\/(?:work-with-us\/)?careers(?:\/[a-z0-9-]+(?:\/apply)?)?$/.test(value)
    ? value
    : "/dashboard";
}

export default async function CandidateLoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    callbackUrl?: string | string[];
    registered?: string | string[];
  }>;
}) {
  await connection();
  const session = await auth();


  const params = await searchParams;
  if (session?.user?.role === "candidate") redirect(safeCallbackUrl(params.callbackUrl));
  return (
    <AccessPanel>
        <p className="recruitment-login-eyebrow">Job Seeker Portal</p>
        <h1 id="access-title">Job seeker sign in</h1>
        <p>Sign in to apply for roles and track your applications.</p>
        {params.registered === "1" ? (
          <p className="candidate-auth-success" role="status">Your account is ready. Sign in to continue.</p>
        ) : null}
        <CandidateLoginForm callbackUrl={safeCallbackUrl(params.callbackUrl)} />
        <p className="candidate-auth-switch">
          New to the job seeker portal? <Link href={"/auth/register?callbackUrl=" + encodeURIComponent(safeCallbackUrl(params.callbackUrl))}>Create an account</Link>
        </p>
    </AccessPanel>
  );
}
