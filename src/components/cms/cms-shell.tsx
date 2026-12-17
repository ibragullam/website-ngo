import type { ReactNode } from "react";
import type { CmsPrincipal } from "@/lib/cms-auth";
import { StaffShell } from "@/components/layout/staff-shell";

export function CmsShell({principal,children}:{principal:CmsPrincipal;children:ReactNode}) {
  return <StaffShell principal={principal} permissions={[...principal.permissions]}>{children}</StaffShell>;
}
