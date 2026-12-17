import { CmsConfirmButton, CmsTaxonomyForm } from "@/components/cms/cms-forms";
import { deleteCmsTag } from "@/features/cms/content-actions";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function CmsTagsPage() {
  const principal = await requireCmsPermission("cms:manage");
  const tags = await prisma.cmsTag.findMany({
    where: { organizationId: principal.organizationId, deletedAt: null },
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });
  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">ORGANIZATION</p>
          <h1>Tags</h1>
          <p>Use tags to describe and connect related posts.</p>
        </div>
      </div>
      <div className="cms-taxonomy-layout">
        <section className="cms-panel">
          <h2>Add a tag</h2>
          <CmsTaxonomyForm kind="tag" />
        </section>
        <section className="cms-panel cms-taxonomy-list">
          <h2>Existing tags</h2>
          {tags.length ? tags.map((tag) => (
            <details className="cms-taxonomy-item" key={tag.id}>
              <summary>
                <span><strong>{tag.name}</strong><small>{tag._count.posts} posts · /{tag.slug}</small></span>
              </summary>
              <CmsTaxonomyForm kind="tag" values={{ id: tag.id, name: tag.name, slug: tag.slug }} />
              <form action={deleteCmsTag}>
                <input name="id" type="hidden" value={tag.id} />
                <CmsConfirmButton message={`Delete the tag “${tag.name}”?`}>
                  Delete tag
                </CmsConfirmButton>
              </form>
            </details>
          )) : <p className="cms-empty-inline">No tags created yet.</p>}
        </section>
      </div>
    </div>
  );
}
