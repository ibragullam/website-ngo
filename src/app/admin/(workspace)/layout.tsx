import type { ReactNode } from "react";
import { connection } from "next/server";

import { RecruitmentShell } from "@/components/recruitment/recruitment-shell";
import { requireRecruitmentRead } from "@/lib/recruitment-auth";

export const instant = false;

export default async function RecruitmentWorkspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();
  const principal = await requireRecruitmentRead();

  return (
    <RecruitmentShell
      principal={principal}
    >
      {children}
    </RecruitmentShell>
  );
}
