import "server-only";
import {headers} from "next/headers";

export function localPreview(host:string|null) {
  if(process.env.APP_ENV!=="development" || process.env.NGO_DEMO !== "true" || process.env.VERCEL || process.env.CI || !host) return false;
  const loopback=/^(localhost|127\.0\.0\.1)(:\d+)?$/;
  if(!loopback.test(host))return false;
  try {
    return [process.env.SITE_URL,process.env.AUTH_URL].every(value=>value&&new URL(value).host===host);
  } catch { return false; }
}
export async function demoMode(){
  return localPreview((await headers()).get("host"));
}
