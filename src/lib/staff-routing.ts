import "server-only";
import {auth} from "@/auth";
import {getStaffPrincipal} from "@/lib/cms-auth";
import {rights} from "@/features/procurement/data";

export const staffLogin="/admin/login?callbackUrl=%2Fadmin";

export function safeStaffCallback(value:unknown):string {
  if(typeof value!=="string"||value.length>1024)return "/admin";
  const path=value.split("?")[0];
  if(!/^\/admin(?:\/(?:dashboard|website|content|procurement|users|settings|engagement|seo)|\/(?:cms|recruitment)(?:\/[a-z0-9_-]+)*)?$/.test(path))return "/admin";
  if(/[\x00-\x20\\#]/.test(value))return "/admin";
  return value;
}

export async function staffDestination(){
  const user=(await auth())?.user;
  if(!user)return staffLogin;
  if(user.role!=="admin")return "/admin/unauthorized";
  const p=await getStaffPrincipal();
  if(!p)return "/admin/unauthorized";
  const can=(key:string)=>p.permissions.has(key);
  const cms=can("cms:read");
  const procurement=cms&&(await rights(p)).includes("read");
  const recruitment=can("recruitment:read");
  if(cms&&(can("cms:users")||(recruitment&&(procurement||can("cms:manage")))))return "/admin/dashboard";
  if(procurement)return "/admin/procurement";
  if(recruitment)return "/admin/recruitment";
  if(cms&&can("cms:settings"))return "/admin/website";
  if(cms)return "/admin/content";
  return "/admin/unauthorized";
}
