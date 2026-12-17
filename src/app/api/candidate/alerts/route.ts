import { timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { alertToken } from "@/features/recruitment/alerts";
import { isSameOriginMutation } from "@/lib/recruitment-api";
import { jobAlertsAvailable } from "@/lib/mailer";
import { prisma } from "@/lib/prisma";

const headers = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  "Referrer-Policy": "origin" };

async function handle(raw: unknown, submit: boolean) {
  const invalid = () => new Response("Invalid or expired link.", { status: 400, headers });
  if (!jobAlertsAvailable() || typeof raw !== "string") return invalid();
  const parsed = z.tuple([z.string().uuid(), z.string().uuid(), z.string().regex(/^\d{13}$/),
    z.string().regex(/^[a-f0-9]{64}$/)]).safeParse(raw.split("."));
  if (!parsed.success) return invalid();
  const [candidateId, organizationId, time] = parsed.data;
  const since = new Date(Number(time));
  if (Date.now() - since.getTime() > 86400000 ||
      !timingSafeEqual(Buffer.from(raw), Buffer.from(alertToken(candidateId, organizationId, since)))) return invalid();
  const where = { candidateId, organizationId, since, enabled: false };
  const alert = await prisma.candidateJobAlert.findFirst({ where });
  if (!alert) return invalid();
  const [title, success] = alert.locale === "fr" ? ["Confirmer les alertes", "Alertes activées"] :
    alert.locale === "sw" ? ["Thibitisha arifa za kazi", "Arifa zimewashwa"] : ["Confirm job alerts", "Job alerts enabled"];
  if (!submit) return new Response(`<!doctype html><meta name="viewport" content="width=device-width"><title>${title}</title>
    <form method="post" action="/api/candidate/alerts"><input type="hidden" name="token" value="${raw}"><button>${title}</button></form>`, { headers });
  const result = await prisma.candidateJobAlert.updateMany({ where, data: { enabled: true } });
  return result.count ? new Response(success, { headers }) : invalid();
}

export async function GET(req: Request) { return handle(new URL(req.url).searchParams.get("token"), false); }
export async function POST(req: Request) {
  if (!isSameOriginMutation(req)) return new Response(null, { status: 403 });
  const form = await req.formData().catch(() => null);
  return handle(form?.get("token"), true);
}
