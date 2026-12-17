import {DocumentUpload} from "@/components/cms/document-upload";
import {releaseDocument} from "@/features/cms/documents";
import Link from "next/link";

import { CmsMediaCard, CmsMediaUploadForm } from "@/components/cms/cms-forms";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;
const pageSize = 24;

export default async function CmsMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; folder?: string; page?: string }>;
}) {
  const principal = await requireCmsPermission("cms:read");
  const params = await searchParams;
  const query = params.q?.trim().slice(0, 100) ?? "";
  const folder = params.folder?.trim().slice(0, 60) ?? "";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const descriptions=await prisma.cmsSetting.findMany({where:{organizationId:principal.organizationId,key:{startsWith:"image:"}}});
  const info=new Map(descriptions.map(r=>[r.key.slice(6),r.value as {tags:string;caption:string}]));
  const where = {
    organizationId: principal.organizationId,
    deletedAt: null,
    ...(folder ? { folder } : {}),
    ...(query
      ? {
          OR: [
            {id:{in:[...info].filter(([,v])=>(v.tags+" "+v.caption).toLowerCase().includes(query.toLowerCase())).map(([id])=>id)}},
            { originalName: { contains: query, mode: "insensitive" as const } },
            { altText: { contains: query, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };
  const [total, media, folders] = await Promise.all([
    prisma.cmsMedia.count({ where }),
    prisma.cmsMedia.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        storageKey: true,sizeBytes:true,_count:{select:{featuredPages:true,featuredPosts:true}},
        originalName: true,
        altText: true,
        folder: true,
        createdAt: true,
      },
    }),
    prisma.cmsMedia.findMany({
      where: { organizationId: principal.organizationId, deletedAt: null },
      distinct: ["folder"],
      select: { folder: true },
      orderBy: { folder: "asc" },
    }),
  ]);
  const docs=principal.permissions.has("cms:manage")?await prisma.cmsSetting.findMany({where:{organizationId:principal.organizationId,key:{startsWith:"resource:"}},orderBy:{updatedAt:"desc"}}):[];
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">ASSETS</p>
          <h1>Media library</h1>
          <p>Upload and organize public images for pages and posts.</p>
        </div>
      </div>
      {principal.permissions.has("cms:manage")&&<details className="studio cms-panel"><summary>Documents · PDF and text</summary><p>Publications only. Never upload personnel records. Maximum 5 MB.</p><DocumentUpload/>{docs.map(row=>{const d=row.value as {name:string;visible:boolean;size:number;tags:string;uploaded:string};const id=row.key.slice(9),url="/api/resources/"+id;return (d.name+" "+d.tags).toLowerCase().includes(query.toLowerCase())?<article className="studio-tile" key={id}><b>{d.name} · {d.visible?"Public":"Private"}</b><p>{d.tags} · {d.uploaded.slice(0,10)} · {Math.ceil(d.size/1024)} KB</p><a href={url+"?preview"} target="_blank" rel="noopener">Preview ↗</a> · <a href={url}>Download</a>{d.visible&&<p>{url}</p>}{principal.permissions.has("cms:settings")&&<form action={releaseDocument} className="studio-row"><input type="hidden" name="id" value={id}/>{!d.visible&&<label><input name="verified" type="checkbox" required/> Scanned and approved for public release</label>}<button name="visibility" value={d.visible?"withdraw":"publish"}>{d.visible?"Withdraw":"Publish document"}</button></form>}</article>:null})}</details>}
      {principal.permissions.has("cms:manage")&&<section className="cms-panel cms-media-upload-panel">
        <div className="cms-panel-heading">
          <div><h2>Upload an image</h2><p>Files are validated and saved to the CMS media library.</p></div>
        </div>
        <CmsMediaUploadForm />
      </section>}
      <section className="cms-panel">
        <form className="cms-filter-bar" method="get">
          <label>
            <span className="sr-only">Search media</span>
            <input className="cms-input" defaultValue={query} name="q" placeholder="Search file name or alt text" />
          </label>
          <select aria-label="Media folder" className="cms-input" defaultValue={folder} name="folder">
            <option value="">All folders</option>
            {folders.map(({ folder: folderName }) => (
              <option key={folderName} value={folderName}>{folderName}</option>
            ))}
          </select>
          <button className="cms-button cms-button-secondary" type="submit">Filter</button>
        </form>
        {media.length ? (
          <><label><input type="checkbox" className="media-view"/> List view</label><div className="cms-media-grid">
            {media.map((item) => (
              <CmsMediaCard
                key={item.id}
                media={{
                  ...item,...info.get(item.id),manage:principal.permissions.has("cms:manage"),
                  url: `/uploads/cms/${item.storageKey}`,
                  createdAt: item.createdAt.toISOString(),
                }}
              />
            ))}
          </div></>
        ) : (
          <p className="cms-empty-inline">No images match this view.</p>
        )}
        {pageCount > 1 ? (
          <nav aria-label="Media pages" className="cms-pagination">
            <span>Page {page} of {pageCount}</span>
            <div>
              {page > 1 ? (
                <Link href={`?q=${encodeURIComponent(query)}&folder=${encodeURIComponent(folder)}&page=${page - 1}`}>Previous</Link>
              ) : null}
              {page < pageCount ? (
                <Link href={`?q=${encodeURIComponent(query)}&folder=${encodeURIComponent(folder)}&page=${page + 1}`}>Next</Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
