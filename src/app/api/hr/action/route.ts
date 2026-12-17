import { NextResponse } from "next/server";

import { hrActionSchema } from "@/features/recruitment/validation";

function confirmationPage({
  title,
  message,
  color,
}: {
  title: string;
  message: string;
  color: string;
}) {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>${title}</title></head><body style="margin:0;background:#f4f7fb;font:16px/1.5 Arial,sans-serif;color:#172033"><main style="max-width:560px;margin:12vh auto;padding:32px;background:#fff;border-radius:16px;box-shadow:0 12px 40px #17203318"><div style="width:12px;height:12px;border-radius:50%;background:${color}"></div><h1>${title}</h1><p>${message}</p></main></body></html>`,
    {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      },
    }
  );
}

export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams;
  const parsed = hrActionSchema.safeParse({
    token: searchParams.get("token"),
    action: searchParams.get("action"),
  });
  if (!parsed.success) {
    return confirmationPage({
      title: "Invalid approval link",
      message: "This link is invalid or incomplete.",
      color: "#b91c1c",
    });
  }

  const label = parsed.data.action === "approve" ? "Approve interview" : "Decline interview";
  // Both interpolated fields are restricted to hex or a fixed enum by hrActionSchema.
  return confirmationPage({
    title: "Confirm HR decision",
    message: `No decision has been saved. Close this page to cancel.</p>
      <form method="post" action="/api/hr/action">
        <input type="hidden" name="token" value="${parsed.data.token}">
        <button type="submit" name="action" value="${parsed.data.action}">${label}</button>
      </form><p>Links expire seven days after screening.`,
    color: "#172033",
  });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const expected = new URL(process.env.SITE_URL || request.url).origin;
  // A form submitted under no-referrer can carry a null Origin.
  if (origin !== expected && !(origin === "null" && request.headers.get("sec-fetch-site") === "same-origin")) {
    return new Response("Invalid origin", { status: 403 });
  }
  const form = await request.formData().catch(() => null);
  const parsed = hrActionSchema.safeParse({ token: form?.get("token"), action: form?.get("action") });
  if (!parsed.success) return new Response("Invalid decision", { status: 400 });
  const { updateApplicationFromHrToken } = await import("@/features/recruitment/screening-service");
  const outcome = await updateApplicationFromHrToken(parsed.data.token, parsed.data.action);
  if (outcome.result === "invalid") {
    return confirmationPage({
      title: "Invalid approval link",
      message: "This link is invalid or is no longer available.",
      color: "#b91c1c",
    });
  }
  if (outcome.result === "already-actioned") {
    return confirmationPage({
      title: "Already actioned",
      message: "A decision has already been recorded for this application.",
      color: "#b45309",
    });
  }
  if (outcome.result === "updated-email-failed") {
    return confirmationPage({
      title: "Decision saved",
      message: "Your decision was saved, but the candidate notification could not be sent. Please notify them directly.",
      color: "#b45309",
    });
  }
  return confirmationPage({
    title: parsed.data.action === "approve" ? "Interview approved" : "Interview declined",
    message: "Your decision has been recorded and the candidate has been notified.",
    color: parsed.data.action === "approve" ? "#047857" : "#b91c1c",
  });
}
