import {modules,block,serialize} from "@/features/cms/blocks";
import Link from "next/link";

import { CmsContentForm } from "@/components/cms/cms-forms";
import { requireCmsPermission } from "@/lib/cms-auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function NewCmsPage({searchParams}:{searchParams:Promise<{kind?:string}>}) {
  const k=(await searchParams).kind||"",kind=modules.includes(k)?k:"";
  const fields:Record<string,string[]>={project:["Category","Status","Location","Implementation dates","Objectives","Outcomes","Related resources"],indicator:["Verified value","Unit","Reporting period","Geography","Source","Historical values"],event:["Event date","Location","Related content"],leadership:["Role","Biography"],story:["Location","Outcomes","Source"],program:["Strategic pillar","Objectives","Services"],consultancy:["Deadline","Terms of reference"],tender:["Deadline","Notice"]};
  const content=kind?serialize([block("Rich text"),...(fields[kind]??(["report","research","newsletter","publication"].includes(kind)?["Publication year","Category","Source"]:[])).map(title=>({...block("Paragraph"),title})),...(["report","research","newsletter","publication"].includes(kind)?[block("Download")]:kind==="video"?[block("Video")]:["album","project"].includes(kind)?[block("Gallery")]:[])]):undefined;
  const principal = await requireCmsPermission("cms:manage");
  const media = await prisma.cmsMedia.findMany({
    where: { organizationId: principal.organizationId, deletedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, originalName: true, storageKey: true },
  });
  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">SITE CONTENT</p>
          <h1>Create {kind||'a page'}</h1>
          <p>Draft a localized public page with its own URL and SEO metadata.</p>
        </div>
        <Link className="cms-button cms-button-secondary" href="/admin/cms/pages">Back to pages</Link>
      </div>
      <section className="cms-panel">
        <CmsContentForm
          kind="page" values={{owner:principal.userId,slug:kind?kind+"-":undefined,content}}
          media={media.map((item) => ({
            ...item,
            url: `/uploads/cms/${item.storageKey}`,
          }))}
        />
      </section>
    </div>
  );
}
