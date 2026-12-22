import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { prisma } from "@/lib/prisma";
import { findCmsOrganizationId } from "@/features/cms/shared";

// Production Next.js indexes public files at startup. Serve CMS uploads created
// since then at the same URL, including requests from the image optimizer.
export async function GET(_request: Request, context: {params: Promise<{storageKey: string}>}) {
  const {storageKey} = await context.params;
  const match = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.(jpg|webp|png)$/.exec(storageKey);
  if (!match) return new Response(null, {status:404});
  const media = await prisma.cmsMedia.findFirst({
    where: {storageKey, organizationId:await findCmsOrganizationId(), deletedAt:null},
    select: {mimeType:true},
  });
  const contentType = match[1] === "jpg" ? "image/jpeg" : "image/"+match[1];
  if (media?.mimeType !== contentType) return new Response(null, {status:404});
  try {
    const bytes = await readFile(join(process.cwd(), "public", "uploads", "cms", storageKey));
    return new Response(new Uint8Array(bytes), {headers:{
      "Content-Type":contentType,
      "Cache-Control":"public, max-age=3600",
      "X-Content-Type-Options":"nosniff",
    }});
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null,{status:404});
    throw error;
  }
}
