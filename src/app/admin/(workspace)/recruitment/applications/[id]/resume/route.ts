import { logFailure } from "@/lib/operational-log";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { getResumePath } from "@/features/recruitment/storage";
import { jobIdSchema } from "@/features/recruitment/validation";
import { getRecruitmentPrincipal } from "@/lib/recruitment-auth";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Authentication required." }, { status: 401 });
  }

  const principal = await getRecruitmentPrincipal();
  if (!principal) {
    return Response.json({ error: "Recruitment access required." }, { status: 403 });
  }

  const { id } = await params;
  const parsedId = jobIdSchema.safeParse(id);
  if (!parsedId.success) return new Response(null, { status: 404 });

  const application = await prisma.recruitmentApplication.findFirst({
    where: {
      id: parsedId.data,
      organizationId: principal.organizationId,
    },
    select: { resumeObjectKey: true },
  });
  if (!application) return new Response(null, { status: 404 });

  try {
    const file = await readFile(getResumePath(application.resumeObjectKey));
    const extension = path.extname(application.resumeObjectKey).toLowerCase();
    const contentTypes: Record<string, string> = {
      ".pdf": "application/pdf",
      ".doc": "application/msword",
      ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    };
    return new Response(file, {
      headers: {
        "Content-Type": contentTypes[extension] ?? "application/octet-stream",
        "Content-Disposition": `attachment; filename="candidate-${parsedId.data}${extension}"`,
        "Content-Length": String(file.byteLength),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return Response.json({ error: "Resume not found." }, { status: 404 });
    }
    logFailure("Could not read a recruitment resume.", error);
    return Response.json({ error: "Resume unavailable." }, { status: 500 });
  }
}
