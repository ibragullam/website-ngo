import Link from "next/link";

import { CmsContentForm } from "@/components/cms/cms-forms";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function NewCmsPostPage() {
  const principal = await requireCmsPermission("cms:manage");
  const [categories, media] = await Promise.all([
    prisma.cmsCategory.findMany({
      where: { organizationId: principal.organizationId, deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.cmsMedia.findMany({
      where: { organizationId: principal.organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, originalName: true, storageKey: true },
    }),
  ]);

  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">PUBLISHING</p>
          <h1>Write a post</h1>
          <p>Save as a draft or publish an update to the public news page.</p>
        </div>
        <Link className="cms-button cms-button-secondary" href="/admin/cms/posts">Back to posts</Link>
      </div>
      <section className="cms-panel">
        <CmsContentForm
          categories={categories}
          kind="post" values={{owner:principal.userId}}
          media={media.map((item) => ({
            ...item,
            url: `/uploads/cms/${item.storageKey}`,
          }))}
        />
      </section>
    </div>
  );
}
