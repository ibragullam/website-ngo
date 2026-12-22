"use server";

import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import { Prisma } from "@/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";
import type { CmsActionState } from "./action-state";
import {
  isUniqueConstraintError,
  writeCmsAudit,
} from "./shared";

function formString(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

function actionError(error: string): CmsActionState {
  return { error };
}

const userSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(100),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(32)
    .regex(/^[a-z0-9][a-z0-9._-]*$/),
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().max(128).optional(),
  roleName: z.enum(["Super Admin", "Admin", "Editor"]),
  isActive: z.boolean(),
});

async function ensureSuperAdminRemains(
  transaction: Prisma.TransactionClient,
  organizationId: string,
  targetUserId: string,
  remainsSuperAdmin: boolean
) {
  if (remainsSuperAdmin) return true;
  const count = await transaction.userRole.count({
    where: {
      userId: { not: targetUserId },
      user: { isActive: true, deletedAt: null },
      role: {
        organizationId,
        name: "Super Admin",
        isSystem: true,
      },
    },
  });
  return count > 0;
}

export async function saveCmsUser(
  _previous: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const principal = await requireCmsPermission("cms:users");
  const id = formString(formData, "id") || undefined;
  const password = formString(formData, "password");
  const parsed = userSchema.safeParse({
    id,
    name: formString(formData, "name"),
    username: formString(formData, "username"),
    email: formString(formData, "email"),
    password,
    roleName: formString(formData, "roleName"),
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) {
    return actionError(
      "Check the name, username, email, role, and account status."
    );
  }
  if ((!id && password.length < 14) || (password && password.length < 14)) {
    return actionError("Passwords must contain at least 14 characters.");
  }
  if (id === principal.userId && !parsed.data.isActive) {
    return actionError("You cannot deactivate your own account.");
  }
  if (id === principal.userId && parsed.data.roleName !== "Super Admin") {
    return actionError("You cannot remove your own Super Admin role.");
  }

  const role = await prisma.role.findFirst({
    where: {
      organizationId: principal.organizationId,
      name: parsed.data.roleName,
      isSystem: true,
    },
    select: { id: true },
  });
  if (!role) return actionError("CMS roles are not initialized. Run the database seed.");

  const existing = id
    ? await prisma.user.findFirst({
        where: {
          id,
          deletedAt: null,
          roleAssignments: {
            some: { role: { organizationId: principal.organizationId } },
          },
        },
        select: {
          id: true,
        },
      })
    : null;
  if (id && !existing) return actionError("User not found in this organization.");

  const passwordHash = password ? await bcrypt.hash(password, 12) : undefined;
  if (!id && !passwordHash) {
    return actionError("A password is required for a new user.");
  }
  const cmsRoleIds = (
    await prisma.role.findMany({
      where: {
        organizationId: principal.organizationId,
        name: { in: ["Super Admin", "Admin", "Editor"] },
        isSystem: true,
      },
      select: { id: true },
    })
  ).map(({ id: roleId }) => roleId);

  try {
    await prisma.$transaction(
      async (transaction) => {
        const current = existing
          ? await transaction.user.findUnique({
              where: { id: existing.id },
              select: { id: true, isActive: true, deletedAt: true },
            })
          : null;
        if (existing && (!current || current.deletedAt)) {
          throw new Error("User no longer exists.");
        }
        const isCurrentSuperAdmin = current
          ? await transaction.userRole.count({
              where: {
                userId: current.id,
                role: {
                  organizationId: principal.organizationId,
                  name: "Super Admin",
                  isSystem: true,
                },
              },
            })
          : 0;
        if (
          isCurrentSuperAdmin &&
          current?.isActive &&
          !(await ensureSuperAdminRemains(
            transaction,
            principal.organizationId,
            current.id,
            parsed.data.roleName === "Super Admin" && parsed.data.isActive
          ))
        ) {
          throw new Error("At least one active Super Admin must remain.");
        }

        const user = current
          ? await transaction.user.update({
              where: { id: current.id },
              data: {
                name: parsed.data.name,
                username: parsed.data.username,
                email: parsed.data.email,
                isActive: parsed.data.isActive,
                ...(passwordHash ? { passwordHash } : {}),
              },
              select: { id: true },
            })
          : await transaction.user.create({
              data: {
                name: parsed.data.name,
                username: parsed.data.username,
                email: parsed.data.email,
                passwordHash: passwordHash ?? "",
                isActive: parsed.data.isActive,
              },
              select: { id: true },
            });

        if (current) {
          await transaction.userRole.deleteMany({
            where: { userId: user.id, roleId: { in: cmsRoleIds } },
          });
        }
        await transaction.userRole.create({
          data: { userId: user.id, roleId: role.id },
        });
        await writeCmsAudit(
          transaction,
          principal,
          current ? "updated" : "created",
          "user",
          user.id
        );
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return actionError("That email or username is already in use.");
    }
    if (
      error instanceof Error &&
      (error.message === "User no longer exists." ||
        error.message === "At least one active Super Admin must remain.")
    ) {
      return actionError(error.message);
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return actionError("Another account change happened at the same time. Retry.");
    }
    throw error;
  }
  revalidatePath("/admin/cms/users");
  revalidatePath("/admin");
  revalidatePath("/admin/cms");
  if (!id) redirect("/admin/cms/users");
  return { error: null, success: "User account saved." };
}

export async function deleteCmsUser(
  _previous: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const principal = await requireCmsPermission("cms:users");
  const id = formString(formData, "id");
  if (!z.string().uuid().safeParse(id).success) return actionError("Invalid user account.");
  if (id === principal.userId) return actionError("You cannot delete your own account.");
  const user = await prisma.user.findFirst({
    where: {
      id,
      deletedAt: null,
      roleAssignments: {
        some: { role: { organizationId: principal.organizationId } },
      },
    },
    select: { id: true, isActive: true },
  });
  if (!user) return actionError("User account not found.");
  try {
    await prisma.$transaction(
      async (transaction) => {
        const isSuperAdmin = await transaction.userRole.count({
          where: {
            userId: user.id,
            role: {
              organizationId: principal.organizationId,
              name: "Super Admin",
              isSystem: true,
            },
          },
        });
        if (
          isSuperAdmin &&
          user.isActive &&
          !(await ensureSuperAdminRemains(
            transaction,
            principal.organizationId,
            user.id,
            false
          ))
        ) {
          throw new Error("At least one active Super Admin must remain.");
        }
        await transaction.user.update({
          where: { id: user.id },
          data: { isActive: false, deletedAt: new Date() },
        });
        await writeCmsAudit(transaction, principal, "deleted", "user", user.id);
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "At least one active Super Admin must remain."
    ) {
      return actionError(error.message);
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return actionError("Another account change happened at the same time. Retry.");
    }
    throw error;
  }
  revalidatePath("/admin/cms/users");
  revalidatePath("/admin");
  revalidatePath("/admin/cms");
  return { error: null, success: "User deleted." };
}

export async function saveCmsSettings(
  _previous: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const principal = await requireCmsPermission("cms:settings");
  const httpUrl = z
    .string()
    .trim()
    .max(300)
    .url()
    .refine((value) => /^https?:\/\//i.test(value))
    .or(z.literal(""));
  const parsed = z.object({
    websiteName: z.string().trim().min(2).max(120),
    siteUrl: httpUrl,
    seoTitle: z.string().trim().max(160),
    seoDescription: z.string().trim().max(300),
    facebookUrl: httpUrl,
    instagramUrl: httpUrl,
    linkedinUrl: httpUrl,
    logoMediaId: z.union([z.string().uuid(), z.literal("")]),
    newsSectionTitle: z.string().trim().max(100),
    newsSectionCount: z.string().trim().regex(/^(?:[1-9]|10)$/),
  }).safeParse({
    websiteName: formString(formData, "websiteName"),
    siteUrl: formString(formData, "siteUrl"),
    seoTitle: formString(formData, "seoTitle"),
    seoDescription: formString(formData, "seoDescription"),
    facebookUrl: formString(formData, "facebookUrl"),
    instagramUrl: formString(formData, "instagramUrl"),
    linkedinUrl: formString(formData, "linkedinUrl"),
    logoMediaId: formString(formData, "logoMediaId"),
    newsSectionTitle: formString(formData, "newsSectionTitle") || "News & Updates",
    newsSectionCount: formString(formData, "newsSectionCount") || "7",
  });
  if (!parsed.success) return actionError("Check the site settings and URL fields.");
  if (parsed.data.logoMediaId) {
    const logo = await prisma.cmsMedia.count({
      where: {
        id: parsed.data.logoMediaId,
        organizationId: principal.organizationId,
        deletedAt: null,
      },
    });
    if (!logo) return actionError("Select an image from the CMS media library.");
  }

  const settings: Record<typeof import("./settings-keys").settingsKeys[number], string> = {
    websiteName: parsed.data.websiteName,
    siteUrl: parsed.data.siteUrl,
    seoTitle: parsed.data.seoTitle,
    seoDescription: parsed.data.seoDescription,
    facebookUrl: parsed.data.facebookUrl,
    instagramUrl: parsed.data.instagramUrl,
    linkedinUrl: parsed.data.linkedinUrl,
    logoMediaId: parsed.data.logoMediaId,
    newsSectionTitle: parsed.data.newsSectionTitle,
    newsSectionCount: parsed.data.newsSectionCount,
    newsSectionEnabled: formData.get("newsSectionEnabled") === "on" ? "true" : "false",
    maintenanceMode: formData.get("maintenanceMode") === "on" ? "true" : "false",
  };
  await prisma.$transaction(async (transaction) => {
    await Promise.all(
      Object.entries(settings).map(([key, value]) =>
        transaction.cmsSetting.upsert({
          where: {
            organizationId_key: {
              organizationId: principal.organizationId,
              key,
            },
          },
          update: { value },
          create: {
            organizationId: principal.organizationId,
            key,
            value,
          },
        })
      )
    );
    await writeCmsAudit(
      transaction,
      principal,
      "updated",
      "settings",
      principal.organizationId
    );
  });
  revalidatePath("/");
  revalidatePath("/admin/cms/settings");
  return { error: null, success: "Site settings saved." };
}

const imageTypes = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;
const maxImageBytes = 5 * 1024 * 1024;

function matchesImageSignature(mimeType: string, buffer: Buffer) {
  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  return (
    mimeType === "image/webp" &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  );
}

export async function uploadCmsMedia(
  _previous: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const principal = await requireCmsPermission("cms:manage");
  const batch=formData.getAll("file");
  if(batch.length>1){let count=0;for(const item of batch){const next=new FormData();next.set("file",item);for(const field of ["folder","altText"])next.set(field,formString(formData,field));const r=await uploadCmsMedia(_previous,next);if(r.error)return actionError(count+" uploaded. "+r.error);count++}return {error:null,success:count+" images uploaded."}}
  const file = formData.get("file");
  const altText = formString(formData, "altText").trim();
  const parsedFolder = z.string().trim().min(1).max(60).safeParse(formString(formData, "folder") || "General");
  if (!parsedFolder.success) return actionError("Folder names must be 1–60 characters.");
  const folder = parsedFolder.data;
  if (!(file instanceof File) || file.size === 0) return actionError("Choose an image to upload.");
  const ext=path.extname(file.name).toLowerCase();
  if(!({ "image/jpeg":[".jpg",".jpeg"], "image/png":[".png"], "image/webp":[".webp"] } as Record<string,string[]>)[file.type]?.includes(ext))return actionError("Choose an image with a matching file extension.");
  if (file.size > maxImageBytes) return actionError("Images must be 5 MB or smaller.");
  if (!Object.hasOwn(imageTypes, file.type)) {
    return actionError("Upload a PNG, JPEG, or WebP image.");
  }
  if (altText.length > 180) return actionError("Alt text must be 180 characters or less.");

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!matchesImageSignature(file.type, buffer)) {
    return actionError("The uploaded file does not match its image format.");
  }
  const storageKey = `${randomUUID()}.${imageTypes[file.type as keyof typeof imageTypes]}`;
  const directory = path.join(process.cwd(), "public", "uploads", "cms");
  const filePath = path.join(directory, storageKey);
  await mkdir(directory, { recursive: true });
  await writeFile(filePath, buffer, { flag: "wx" });
  try {
    await prisma.$transaction(async (transaction) => {
      const record = await transaction.cmsMedia.create({
        data: {
          organizationId: principal.organizationId,
          uploaderId: principal.userId,
          storageKey,
          originalName: path.basename(file.name).slice(0, 200),
          mimeType: file.type,
          sizeBytes: file.size,
          folder,
          altText: altText || null,
        },
        select: { id: true },
      });
      await writeCmsAudit(transaction, principal, "uploaded", "media", record.id);
      return record;
    });
    revalidatePath("/admin/cms/media");
    return { error: null, success: "Image uploaded." };
  } catch (error) {
    await unlink(filePath);
    throw error;
  }
}

export async function deleteCmsMedia(
  _previous: CmsActionState,
  formData: FormData
): Promise<CmsActionState> {
  const principal = await requireCmsPermission("cms:manage");
  const id = formString(formData, "id");
  if (!z.string().uuid().safeParse(id).success) return actionError("Invalid media record.");
  const media = await prisma.cmsMedia.findFirst({
    where: {
      id,
      organizationId: principal.organizationId,
      deletedAt: null,
    },
    select: {
      id: true,
      storageKey: true,
      _count: { select: { featuredPosts: true, featuredPages: true } },
    },
  });
  if (!media) return actionError("Media not found.");
  if(await prisma.cmsSetting.findFirst({where:{organizationId:principal.organizationId,key:{startsWith:"news:source:"},value:{path:["mediaId"],equals:id}}}))
    return actionError("This image is the original media for an Instagram story.");
  if (media._count.featuredPosts || media._count.featuredPages) {
    return actionError("Remove this image from featured content before deleting it.");
  }
  const refs={organizationId:principal.organizationId,content:{contains:media.storageKey}};
  if(await prisma.cmsPage.count({where:refs})||await prisma.cmsPost.count({where:refs})||await prisma.cmsSetting.count({where:{organizationId:principal.organizationId,OR:[{value:{path:["draft","photo"],equals:"/uploads/cms/"+media.storageKey}},{value:{path:["live","photo"],equals:"/uploads/cms/"+media.storageKey}},{value:{path:["draft","logo"],equals:"/uploads/cms/"+media.storageKey}},{value:{path:["live","logo"],equals:"/uploads/cms/"+media.storageKey}},{value:{path:["icon"],equals:"/uploads/cms/"+media.storageKey}},{value:{path:["content"],string_contains:media.storageKey}},{value:{path:["featuredMediaId"],equals:id}}]}}))return actionError("Image in use by content, website settings or a revision.");
  const logoSetting = await prisma.cmsSetting.findUnique({
    where: {
      organizationId_key: {
        organizationId: principal.organizationId,
        key: "logoMediaId",
      },
    },
    select: { value: true },
  });
  if (logoSetting?.value === media.id) {
    return actionError("Choose a different site logo before deleting this image.");
  }
  if (!/^[0-9a-f-]{36}\.(png|jpg|webp)$/.test(media.storageKey)) {
    throw new Error("Invalid stored CMS media key.");
  }
  const directory = path.join(process.cwd(), "public", "uploads", "cms");
  const filePath = path.join(directory, media.storageKey);
  if (path.dirname(filePath) !== directory) throw new Error("Invalid media path.");
  try {
    await unlink(filePath);
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) {
      throw error;
    }
  }
  await prisma.$transaction(async (transaction) => {
    await transaction.cmsMedia.delete({ where: { id: media.id } });
    await writeCmsAudit(transaction, principal, "deleted", "media", media.id);
  });
  revalidatePath("/admin/cms/media");
  return { error: null, success: "Image deleted." };
}
