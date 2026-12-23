import { timingSafeEqual } from "node:crypto";
import { dispatch } from "@/features/portal/service";
export async function POST(req: Request) {
  const secret = process.env.PORTAL_DELIVERY_SECRET;
  if (!secret || secret.length < 32) return new Response(null, { status: 503 });
  const a = Buffer.from(req.headers.get("authorization") ?? ""),
    b = Buffer.from("Bearer " + secret);
  if (a.length !== b.length || !timingSafeEqual(a, b))
    return new Response(null, { status: 401 });
  return Response.json({ processed: await dispatch() });
}
