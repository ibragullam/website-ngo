import {History} from "@/components/cms/history";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CmsContentForm } from "@/components/cms/cms-forms";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function EditCmsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const principal = await requireCmsPermission("cms:manage");
  const { id } = await params;
  const [page, media] = await Promise.all([
    prisma.cmsPage.findFirst({
      where: { id, organizationId: principal.organizationId, deletedAt: null },
    }),
    prisma.cmsMedia.findMany({
      where: { organizationId: principal.organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      select: { id: true, originalName: true, storageKey: true },
    }),
  ]);
  if (!page) notFound();

  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">SITE CONTENT</p>
          <h1>Edit page</h1>
          <p>Update this page, its language, and search metadata.</p>
        </div>
        <div className="cms-heading-actions">
          {page.status === "PUBLISHED" ? (
            <Link
              className="cms-button cms-button-secondary"
              href={`/${page.locale}/${page.slug}`}
              target="_blank"
            >
              Preview
            </Link>
          ) : null}
          <Link className="cms-button cms-button-secondary" href="/admin/cms/pages">Back to pages</Link>
        </div>
      </div>
      <History kind="page" id={id}/>
      <section className="cms-panel">
        <CmsContentForm
          kind="page"
          media={media.map((item) => ({
            ...item,
            url: `/uploads/cms/${item.storageKey}`,
          }))}
          values={{
            id: page.id,
            version: page.updatedAt.toISOString(),
            title: page.title,
            slug: page.slug,
            locale: page.locale,
            content: page.content, owner:principal.userId,publishAt:page.publishedAt?.toISOString().slice(0,16),
            status: page.status,
            seoTitle: page.seoTitle,
            seoDescription: page.seoDescription,
            featuredMediaId: page.featuredMediaId,
          }}
        />
      </section>
    </div>
  );
}
