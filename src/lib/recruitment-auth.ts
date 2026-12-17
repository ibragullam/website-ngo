import "server-only";
import {redirect} from "next/navigation";
import {getStaffPrincipal,denyStaffAccess,type CmsPrincipal} from "./cms-auth";

export type RecruitmentPrincipal = CmsPrincipal & {canManage:boolean};

export async function getRecruitmentPrincipal():Promise<RecruitmentPrincipal|null>{
  const staff=await getStaffPrincipal();
  if(!staff?.permissions.has("recruitment:read"))return null;
  return {...staff,canManage:staff.permissions.has("recruitment:manage")};
}

export async function requireRecruitmentRead():Promise<RecruitmentPrincipal>{
  const principal=await getRecruitmentPrincipal();
  if(!principal)return denyStaffAccess("/admin/recruitment");
  return principal;
}

export async function requireRecruitmentManage():Promise<RecruitmentPrincipal>{
  const principal=await requireRecruitmentRead();
  if(!principal.canManage)redirect("/admin/unauthorized");
  return principal;
}
