import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_RESUME_BYTES = 5 * 1024 * 1024;

function uploadDirectory() {
  return path.resolve(
    /*turbopackIgnore: true*/ process.env.RECRUITMENT_UPLOAD_DIR?.trim() ||
      path.join(process.cwd(), ".private", "recruitment")
  );
}

export async function storeResume(file: File) {
  if (file.size < 8 || file.size > MAX_RESUME_BYTES) {
    return null;
  }

  const extension = path.extname(file.name).toLowerCase();
  const allowedTypes: Record<string, string[]> = {
    ".odt": ["application/vnd.oasis.opendocument.text"],
    ".rtf": ["application/rtf","text/rtf","application/x-rtf"],
    ".pdf": ["application/pdf"],
    ".doc": ["application/msword"],
    ".docx": ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  };
  const allowedMimeTypes = allowedTypes[extension];
  if (
    !allowedMimeTypes ||
    (file.type && file.type !== "application/octet-stream" && !allowedMimeTypes.includes(file.type))
  ) {
    return null;
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const isPdf = extension === ".pdf" && buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  const isDoc =
    extension === ".doc" &&
    buffer.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]));
  const isOffice =
    (extension === ".docx" || extension === ".odt") &&
    buffer[0] === 0x50 &&
    buffer[1] === 0x4b &&
    buffer[2] === 0x03 &&
    buffer[3] === 0x04;
  const isRtf = extension === ".rtf" && buffer.subarray(0, 5).toString() === "{\\rtf";
  const validArchive = isOffice && buffer.includes(extension === ".docx" ? "word/document.xml" : "content.xml");
  if (!isPdf && !isDoc && !validArchive && !isRtf) return null;

  const objectKey = `${randomUUID()}${extension}`;
  const absolutePath = path.join(/*turbopackIgnore: true*/ uploadDirectory(), objectKey);
  await mkdir(uploadDirectory(), { recursive: true, mode: 0o700 });
  await writeFile(absolutePath, buffer, { flag: "wx", mode: 0o600 });

  return {
    objectKey,
    absolutePath,
    fileName: path.basename(file.name).slice(0, 180),
    sizeBytes: buffer.byteLength,
  };
}

export function getResumePath(objectKey: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(pdf|doc|docx|odt|rtf)$/i.test(objectKey)) {
    throw new Error("Invalid resume object key.");
  }

  return path.join(/*turbopackIgnore: true*/ uploadDirectory(), objectKey);
}

export async function removeResume(absolutePath: string) {
  await unlink(absolutePath);
}
