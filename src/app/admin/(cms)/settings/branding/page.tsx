import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";
import { keyOf } from "@/features/procurement/data";
import { redirect } from "next/navigation";
import { z } from "zod";
import Appearance, { type Scheme } from "./preview";
import { passes } from "./contrast";
export const instant = false;
async function save(data: FormData) {
  "use server";
  const { organizationId, userId } = await requireCmsPermission("cms:settings");
  const color = z.string().regex(/^#[a-f0-9]{6}$/i),
    asset = z
      .string()
      .regex(
        /^\/(?:uploads\/cms\/[a-zA-Z0-9_.-]+|hand-in-hand-east-africa-logo.png|favicon.ico)$/,
      ),
    font = z.enum(["Inter", "Plus Jakarta Sans"]);
  const parsed = z
    .object({
      primary: color,
      secondary: color,
      accent: color,
      logo: asset,
      icon: asset,
      heading: font,
      body: font,
    })
    .safeParse(Object.fromEntries(data));
  if (
    !parsed.success ||
    !passes(parsed.data.primary) ||
    !passes(parsed.data.secondary)
  )
    redirect("/admin/settings/branding?error=1");
  const value = parsed.data,
    key = "admin-appearance-draft";
  await prisma.$transaction([
    prisma.cmsSetting.upsert({
      where: keyOf(organizationId, key),
      create: { organizationId, key, value },
      update: { value },
    }),
    prisma.auditLog.create({
      data: {
        organizationId,
        actorId: userId,
        action: "save-draft",
        entityType: "branding",
      },
    }),
  ]);
  redirect("/admin/settings/branding?saved=1");
}
export default async function Branding({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const staff = await requireCmsPermission("cms:settings");
  const draft = await prisma.cmsSetting.findUnique({
      where: keyOf(staff.organizationId, "admin-appearance-draft"),
    }),
    q = await searchParams;
  return (
    <section className="desk">
      <header className="desk-head">
        <div>
          <p className="kicker">System settings</p>
          <h1>Branding & appearance</h1>
          <p>
            Shared proposals stay in preview until the organization approves
            publication.
          </p>
        </div>
      </header>
      <p role="status">
        {q.error
          ? "Check colour contrast and local image paths."
          : q.saved
            ? "Draft saved. Live branding is unchanged."
            : ""}
      </p>
      <Appearance saved={draft?.value as Scheme | undefined} save={save} />
    </section>
  );
}
