import { readFile } from "node:fs/promises";
import { z } from "zod";
import { getCandidatePrincipal } from "@/lib/candidate-auth";
import { prisma } from "@/lib/prisma";
import { getResumePath } from "@/features/recruitment/storage";
import { owned, visible } from "@/features/portal/service";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const c = await getCandidatePrincipal();
  const { id } = await params;
  const missing = () => new Response(null, { status: 404 });
  if (!c || !z.uuid().safeParse(id).success) return missing();
  const kind = new URL(req.url).searchParams.get("kind");
  const download = (
    body: Uint8Array<ArrayBuffer> | string,
    name: string,
    type = "application/octet-stream",
  ) =>
    new Response(body, {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": 'attachment; filename="' + name + '"',
        "Content-Type": type,
        "X-Content-Type-Options": "nosniff",
      },
    });
  let key: unknown;
  if (!kind)
    key = (
      await prisma.candidateFile.findFirst({ where: { id, candidateId: c.id } })
    )?.objectKey;
  else if (kind === "message")
    key = (
      await prisma.candidateMessage.findFirst({
        where: { id, application: owned(c.id), ...visible() },
      })
    )?.attachmentKey;
  else {
    const a = await prisma.recruitmentApplication.findFirst({
      where: { id, ...owned(c.id) },
      include: { interview: true, job: true },
    });
    if (!a) return missing();
    if (
      kind === "calendar" &&
      a.interview &&
      a.publicStage === "Interview scheduled"
    ) {
      const i = a.interview;
      const date = (d: Date) =>
        d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      const esc = (v: string) =>
        v
          .replaceAll("\\", "\\\\")
          .replace(/[\r\n]/g, " ")
          .replace(/([;,])/g, "\\$1");
      return download(
        [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//HIHEATZ//Recruitment//EN",
          "BEGIN:VEVENT",
          "UID:" + id + "@handinhandea.or.tz",
          "SEQUENCE:" + i.revision,
          "DTSTAMP:" + date(new Date()),
          "DTSTART:" + date(i.startsAt),
          "DTEND:" + date(new Date(i.startsAt.getTime() + 60000 * i.duration)),
          "SUMMARY:Interview - " + esc(a.job.title),
          "LOCATION:" + esc(i.venue),
          "DESCRIPTION:" + esc(i.instructions),
          "END:VEVENT",
          "END:VCALENDAR",
          "",
        ].join("\r\n"),
        "interview.ics",
        "text/calendar; charset=utf-8",
      );
    }
    if (kind === "letter")
      return download(
        a.coverLetter,
        "cover-letter.txt",
        "text/plain; charset=utf-8",
      );
    if (kind === "resume") key = a.resumeObjectKey;
    if (kind === "certificate")
      key = (a.answers as Record<string, unknown>)?.certificateKey;
  }
  if (typeof key !== "string") return missing();
  try {
    return download(
      new Uint8Array(await readFile(getResumePath(key))),
      "document." + key.split(".").pop(),
    );
  } catch {
    return missing();
  }
}
