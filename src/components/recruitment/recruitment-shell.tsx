import type {ReactNode} from "react";
import type {RecruitmentPrincipal} from "@/lib/recruitment-auth";
import {StaffShell} from "@/components/layout/staff-shell";

export function RecruitmentShell({principal,children}:{principal:RecruitmentPrincipal;children:ReactNode}){
  return <StaffShell principal={principal} permissions={[...principal.permissions]}>{children}</StaffShell>;
}
