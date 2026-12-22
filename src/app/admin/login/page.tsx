import { AccessPanel } from "@/components/ui/access-panel";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import {auth} from "@/auth";
import {safeStaffCallback,staffDestination} from "@/lib/staff-routing";

import { LoginForm } from "./login-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Administration Console",
  robots: { index: false, follow: false },
};

export default async function StaffLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  await connection();
  const callbackUrl=safeStaffCallback((await searchParams).callbackUrl);
  if((await auth())?.user?.role==="admin"){
    redirect(callbackUrl==="/admin"?await staffDestination():callbackUrl);
  }

  return (
    <AccessPanel staff>
        <p className="recruitment-login-eyebrow">Staff access</p>
        <h1 id="access-title">Administration Console</h1>
        <p>Sign in to manage your work at Hand in Hand Eastern Africa Tanzania.</p>
        <LoginForm callbackUrl={callbackUrl} />
    </AccessPanel>
  );
}
