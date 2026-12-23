import { AccessPanel } from "@/components/ui/access-panel";
import type { Metadata } from "next";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { CandidateRegistrationForm } from "./registration-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Create a candidate account",
  robots: { index: false, follow: false },
};

export default async function CandidateRegistrationPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  await connection();
  const session = await auth();


  const params = await searchParams;
  const rawCallback = params.callbackUrl;
  const callbackUrl =
    typeof rawCallback === "string" &&
    (rawCallback === "/dashboard" || rawCallback==="/candidate/dashboard" ||
      /^\/(en|sw|fr)\/(?:work-with-us\/)?careers(?:\/[a-z0-9-]+(?:\/apply)?)?$/.test(rawCallback))
      ? rawCallback
      : "/candidate/dashboard";

  if (session?.user?.role === "candidate") redirect(callbackUrl);

  return (
    <AccessPanel>
        <p className="recruitment-login-eyebrow">Job Seeker Portal</p>
        <h1 id="access-title">Create your account</h1>
        <p>Register to apply for vacancies and keep track of your applications.</p>
        <CandidateRegistrationForm callbackUrl={callbackUrl} />
        <p className="candidate-auth-switch">
          Already registered? <Link href={"/auth/login?callbackUrl=" + encodeURIComponent(callbackUrl)}>Sign in</Link>
        </p>
    </AccessPanel>
  );
}
