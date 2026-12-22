import type { ReactNode } from "react";
import type { CmsPrincipal } from "@/lib/cms-auth";
import type { RecruitmentPrincipal } from "@/lib/recruitment-auth";
import {logFailure} from "@/lib/operational-log";
import { prisma } from "@/lib/prisma";
import {rights} from "@/features/procurement/data";
import { Workspace } from "./workspace";

export async function StaffShell({ principal, permissions, children }: {
  principal: CmsPrincipal | RecruitmentPrincipal; permissions: string[]; children: ReactNode;
}) {
  const pending = permissions.includes("recruitment:read") ?
    await prisma.recruitmentApplication.count({
      where: { organizationId:principal.organizationId, status:"IN_REVIEW" },
    }).catch(error => {
      logFailure("admin.review_badge.unavailable",error);
      return undefined;
    }) : undefined;
  if(permissions.includes("cms:read")&&(await rights(principal)).includes("read"))permissions=[...permissions,"procurement:read"];
  return <Workspace cms={!("canManage" in principal)} name={principal.name} email={principal.email}
    organization={principal.organizationName} permissions={permissions} pending={pending}>{children}</Workspace>;
}
