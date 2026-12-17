import { logFailure } from "@/lib/operational-log";
import { Prisma } from "@/generated/prisma/client";
import { NextResponse } from "next/server";

import { registerCandidate } from "@/features/recruitment/candidate-service";
import { candidateRegistrationSchema } from "@/features/recruitment/validation";
import { allowRecruitmentAttempt } from "@/features/recruitment/rate-limit";
import { isSameOriginMutation } from "@/lib/recruitment-api";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  if (Number(request.headers.get("content-length") || 0) > 10_000) {
    return NextResponse.json({ error: "Request is too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Provide valid JSON." }, { status: 400 });
  }
  const parsed = candidateRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a name, valid email, and password with at least 12 characters." },
      { status: 400 }
    );
  }

  if (
    !(await allowRecruitmentAttempt(
      "candidate-register",
      parsed.data.email,
      5,
      60 * 60 * 1000
    ))
  ) {
    return NextResponse.json(
      { error: "Too many registration attempts. Try again later." },
      { status: 429 }
    );
  }

  try {
    const candidate = await registerCandidate(parsed.data);
    return NextResponse.json(candidate, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 });
    }
    logFailure("Candidate registration failed.", error);
    return NextResponse.json({ error: "Could not create your account." }, { status: 500 });
  }
}
