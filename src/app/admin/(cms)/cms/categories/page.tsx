import { CmsConfirmButton, CmsTaxonomyForm } from "@/components/cms/cms-forms";
import { deleteCmsCategory } from "@/features/cms/content-actions";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function CmsCategoriesPage() {
  const principal = await requireCmsPermission("cms:manage");
  const categories = await prisma.cmsCategory.findMany({
    where: { organizationId: principal.organizationId, deletedAt: null },
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });
  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">ORGANIZATION</p>
          <h1>Categories</h1>
          <p>Group posts into topics readers can browse.</p>
        </div>
      </div>
      <div className="cms-taxonomy-layout">
        <section className="cms-panel">
          <h2>Add a category</h2>
          <CmsTaxonomyForm kind="category" />
        </section>
        <section className="cms-panel cms-taxonomy-list">
          <h2>Existing categories</h2>
          {categories.length ? categories.map((category) => (
            <details className="cms-taxonomy-item" key={category.id}>
              <summary>
                <span><strong>{category.name}</strong><small>{category._count.posts} posts · /{category.slug}</small></span>
              </summary>
              <CmsTaxonomyForm
                kind="category"
                values={{
                  id: category.id,
                  name: category.name,
                  slug: category.slug,
                  description: category.description,
                }}
              />
              <form action={deleteCmsCategory}>
                <input name="id" type="hidden" value={category.id} />
                <CmsConfirmButton message={`Delete the category “${category.name}”?`}>
                  Delete category
                </CmsConfirmButton>
              </form>
            </details>
          )) : <p className="cms-empty-inline">No categories created yet.</p>}
        </section>
      </div>
    </div>
  );
}
