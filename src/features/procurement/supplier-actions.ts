"use server";
import { signIn, signOut } from "@/auth";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { prisma as db } from "@/lib/prisma";
import { findCmsOrganizationId } from "@/features/cms/shared";
import { allowRecruitmentAttempt } from "@/features/recruitment/rate-limit";
import { demoMode } from "@/config/demo";
import { createHash, randomBytes } from "node:crypto";
import { appendFile, mkdir } from "node:fs/promises";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { fields, kinds, documentKinds, notify, root, supplier } from "./supply";
const digest = (v: string) => createHash("sha256").update(v).digest("hex");
export async function account(f: FormData) {
  const get = (k: string) =>
    String(f.get(k) || "")
      .trim()
      .slice(0, 250);
  const op = get("op"),
    email = get("email").toLowerCase(),
    password = String(f.get("password") || "");
  const fail = (path: string): never =>
    redirect(root + "/" + path + "?error=1");
  if (op === "logout") await signOut({ redirectTo: root + "/login" });
  if (op === "login") {
    try {
      await signIn("supplier", {
        email,
        password,
        redirectTo: root + "/dashboard",
      });
    } catch (e) {
      if (e instanceof AuthError) return fail("login");
      throw e;
    }
    return;
  }
  const org = await findCmsOrganizationId();
  if (op === "confirm") {
    if (!/^[a-f0-9]{64}$/.test(get("token"))) return fail("login");
    const token = digest(get("token"));
    const row = await db.supplier.findFirst({
      where: { org, token, expires: { gt: new Date() } },
    });
    if (
      !row ||
      (row.verified &&
        (password.length < 14 || Buffer.byteLength(password) > 72))
    )
      return fail("login");
    const passwordHash = row.verified
      ? await bcrypt.hash(password, 12)
      : undefined;
    const ok = await db.$transaction(async (tx) => {
      const changed = await tx.supplier.updateMany({
        where: { id: row.id, token, expires: { gt: new Date() } },
        data: {
          verified: true,
          version: { increment: 1 },
          token: null,
          expires: null,
          passwordHash,
        },
      });
      if (changed.count && !row.verified)
        await notify(
          tx,
          org,
          row.id,
          "registration:" + row.id,
          "Registration",
          { name: row.name },
        );
      return changed.count;
    });
    if (!ok) return fail("login");
    redirect(root + "/login?confirmed=1");
  }
  if (["register", "reset"].includes(op)) {
    if (
      !(await demoMode()) ||
      !z.email().safeParse(email).success ||
      !(await allowRecruitmentAttempt("supplier-account", email, 4, 900000))
    )
      return fail(op);
    const token = randomBytes(32).toString("hex"),
      data = { token: digest(token), expires: new Date(Date.now() + 1800000) };
    let capture = false;
    if (op === "register") {
      if (
        !get("name") ||
        !kinds.includes(get("kind")) ||
        !f.has("privacy") ||
        password.length < 14 ||
        Buffer.byteLength(password) > 72
      )
        return fail(op);
      const result = await db.supplier.createMany({
        skipDuplicates: true,
        data: [
          {
            name: get("name"),
            kind: get("kind"),
            email,
            org,
            passwordHash: await bcrypt.hash(password, 12),
            profile: { privacy: new Date().toISOString() },
            ...data,
          },
        ],
      });
      capture = !!result.count;
    } else
      capture = !!(
        await db.supplier.updateMany({
          where: { org, email, verified: true },
          data,
        })
      ).count;
    if (capture) {
      await mkdir(".private", { recursive: true });
      await appendFile(
        ".private/supplier-mail.jsonl",
        JSON.stringify({
          email,
          path: root + "/confirm?token=" + token + "&mode=" + op,
        }) + "\n",
        { mode: 0o600 },
      );
    }
    redirect(root + "/login?sent=1");
  }
  const user = await supplier();
  if (!user) redirect(root + "/login");
  if (op === "profile") {
    await db.supplier.update({
      where: { id: user.id },
      data: {
        profile: {
          ...(user.profile as Record<string, string>),
          ...Object.fromEntries(fields.map((k) => [k, get(k)])),
        },
      },
    });
  } else if (op === "inbox") {
    await db.supplyMessage.updateMany({
      where: { id: get("id"), supplierId: user.id },
      data: { read: get("read") === "yes" },
    });
  } else if (op === "documents") {
    const file = f.get("file");
    if (
      !(await demoMode()) ||
      !(await documentKinds(org, user.kind)).includes(get("kind")) ||
      !(file instanceof File) ||
      file.size > 900000 ||
      file.type !== "application/pdf" ||
      !(await allowRecruitmentAttempt(
        "portal-upload",
        "supplier:" + user.id,
        6,
        900000,
      ))
    )
      return fail(op);
    const bytes = Buffer.from(await file.arrayBuffer());
    if (
      !bytes.toString("ascii", 0, 5).startsWith("%PDF-") ||
      !bytes.subarray(-256).includes("%%EOF")
    )
      return fail(op);
    if (get("expires") && !z.iso.date().safeParse(get("expires")).success)
      return fail(op);
    await db.supplyDocument.create({
      data: {
        supplierId: user.id,
        kind: get("kind"),
        content: bytes,
        expires: get("expires") ? new Date(get("expires")) : null,
      },
    });
  } else return fail("dashboard");
  redirect(root + "/" + op + "?saved=1");
}
