import type { ReactNode } from "react";
import { connection } from "next/server";

import { CmsShell } from "@/components/cms/cms-shell";
import { requireCmsPermission } from "@/lib/cms-auth";

export const instant = false;

export default async function CmsLayout({ children }: { children: ReactNode }) {
  await connection();
  const principal = await requireCmsPermission("cms:read");
  return <CmsShell principal={principal}>{children}</CmsShell>;
}
