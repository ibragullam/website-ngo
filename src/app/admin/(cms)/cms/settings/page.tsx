import Link from "next/link";
import { settingsKeys } from "@/features/cms/settings-keys";
import { CmsSettingsForm } from "@/components/cms/cms-forms";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function CmsSettingsPage() {
  const principal = await requireCmsPermission("cms:settings");
  const [settings, media] = await Promise.all([
    prisma.cmsSetting.findMany({
      where: { organizationId: principal.organizationId,key:{in:[...settingsKeys]} },
      select: { key: true, value: true },
    }),
    prisma.cmsMedia.findMany({
      where: { organizationId: principal.organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, originalName: true },
    }),
  ]);
  const values = Object.fromEntries(
    settings.map(({ key, value }) => [
      key,
      typeof value === "string" ? value : "",
    ])
  );

  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">CONFIGURATION</p>
          <h1>Site settings</h1>
          <p>Manage website identity, SEO defaults, social links, and availability. <Link className="cms-button cms-button-secondary" href="/admin/website/contact-settings">Contact details</Link></p>
        </div>
      </div>
      <section className="cms-panel">
        <CmsSettingsForm media={media} values={values} />
      </section>
    </div>
  );
}
