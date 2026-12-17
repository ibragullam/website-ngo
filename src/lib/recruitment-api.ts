import {hosted} from "@/config/runtime";
import "server-only";

import { getRecruitmentPrincipal } from "@/lib/recruitment-auth";

export function isSameOriginMutation(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const expected=hosted(process.env)?process.env.SITE_URL:new URL(request.url).origin;
    return origin===expected;
  } catch {
    return false;
  }
}

export async function getRecruitmentApiPrincipal(permission: "read" | "manage") {
  const principal = await getRecruitmentPrincipal();
  if (!principal) {
    return {
      principal: null,
      response: Response.json({ error: "Recruitment access required." }, { status: 401 }),
    };
  }
  if (permission === "manage" && !principal.canManage) {
    return {
      principal: null,
      response: Response.json({ error: "Recruitment management access required." }, { status: 403 }),
    };
  }
  return { principal, response: null };
}
