import {postDetails} from "@/features/news/data";
import { notFound } from "next/navigation";
import {History} from "@/components/cms/history";
import Link from "next/link";

import { CmsContentForm } from "@/components/cms/cms-forms";
import { changeCmsPostStatus } from "@/features/cms/content-actions";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function EditCmsPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const principal = await requireCmsPermission("cms:manage");
  const { id } = await params;
  const [post, categories, media] = await Promise.all([
    prisma.cmsPost.findFirst({
      where: { id, organizationId: principal.organizationId, deletedAt: null },
      include: {
        categories: { select: { categoryId: true } },
        tags: { select: { tag: { select: { name: true } } } },
      },
    }),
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
  if (!post) notFound();

  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">PUBLISHING</p>
          <h1>Edit post</h1>
          <p>Update the post and its publishing details.</p>
        </div>
        <div className="cms-heading-actions">
          {post.status === "PUBLISHED" ? (
            <Link
              className="cms-button cms-button-secondary"
              href={`/${post.locale}/media/news/${post.slug}`}
              target="_blank"
            >
              Preview
            </Link>
          ) : null}
          <Link className="cms-button cms-button-secondary" href="/admin/cms/posts">Back to posts</Link>
        </div>
      </div>
      <History kind="post" id={id}/>
      <section className="cms-panel">
        <CmsContentForm
          categories={categories}
          kind="post"
          media={media.map((item) => ({
            ...item,
            url: `/uploads/cms/${item.storageKey}`,
          }))}
          values={{
            ...await postDetails(principal.organizationId,post.id),
            id: post.id,
            version: post.updatedAt.toISOString(),
            title: post.title,
            slug: post.slug,
            locale: post.locale,
            excerpt: post.excerpt,
            content: post.content, owner:principal.userId,publishAt:post.publishedAt?.toISOString().slice(0,16),
            status: post.status,
            seoTitle: post.seoTitle,
            seoDescription: post.seoDescription,
            featuredMediaId: post.featuredMediaId,
            categoryIds: post.categories.map(({ categoryId }) => categoryId),
            tags: post.tags.map(({ tag }) => tag.name).join(", "),
          }}
        />
        <form action={changeCmsPostStatus} className="cms-quick-status">
          <input name="id" type="hidden" value={post.id} />
          <label>
            Quick status
            <select className="cms-input" defaultValue={post.status} name="status">
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </label>
          <button className="cms-button cms-button-secondary" type="submit">Update status</button>
        </form>
      </section>
    </div>
  );
}
