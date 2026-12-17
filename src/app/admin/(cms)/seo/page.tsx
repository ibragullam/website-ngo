import Link from "next/link";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {pagePath} from "@/lib/navigation";
import {published} from "@/lib/public-content";

export const instant=false;
export default async function SearchCoverage(){
  const p=await requireCmsPermission();
  const where={organizationId:p.organizationId,...published()};
  const select={id:true,title:true,slug:true,locale:true,seoTitle:true,seoDescription:true};
  const [pages,posts]=await Promise.all([prisma.cmsPage.findMany({where,select}),prisma.cmsPost.findMany({where,select})]);
  const items=[...pages.map(x=>({...x,kind:"pages",path:pagePath(x.slug)})),...posts.map(x=>({...x,kind:"posts",path:"media/news/"+x.slug}))];
  const pending=items.filter(x=>!x.seoTitle||!x.seoDescription);
  return <div className="cms-page"><header className="cms-page-heading"><div><p className="cms-eyebrow">SEARCH VISIBILITY</p><h1>SEO & marketing</h1>
    <p>{pending.length} of {items.length} published CMS pages and posts use a fallback title or description.</p></div>
    <a className="cms-button cms-button-secondary" href="/sitemap.xml">Public sitemap</a></header>
    <section className="cms-panel"><h2>Metadata review</h2>
      {!pending.length&&<p>No missing custom metadata.</p>}
      {pending.map(row=><div key={row.id} className="hub-row">
        <span>{row.locale.toUpperCase()} · {row.title}</span>
        <small>{[!row.seoTitle&&"Title",!row.seoDescription&&"Description"].filter(Boolean).join(" · ")}</small>
        <Link href={"/"+row.locale+"/"+row.path}>Preview</Link>
        {p.permissions.has("cms:manage")&&<Link href={"/admin/cms/"+row.kind+"/"+row.id}>Edit metadata</Link>}
      </div>)}
    </section>
  </div>;
}
