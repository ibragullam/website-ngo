import {projects} from "@/lib/project-directory";
import {editions} from "@/features/newsletters/catalog";
import {notices} from "@/features/procurement/data";
import {demoMode} from "@/config/demo";
import type {MetadataRoute} from "next";
import {connection} from "next/server";
import {activeJobs} from "@/features/recruitment/data";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {locales} from "@/lib/locales";
import {entries,pagePath,urlFor,validPageSlug,validSlug} from "@/lib/navigation";
import {pages,published,builtIn,related} from "@/lib/public-content";
import {origin} from "@/lib/seo";
import {prisma} from "@/lib/prisma";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
  await connection();
  if(await demoMode())return [];
  const organizationId=await findCmsOrganizationId();
  const jobs=await prisma.recruitmentJob.findMany({where:activeJobs(),select:{slug:true,updatedAt:true}});
  const result:MetadataRoute.Sitemap=[];
  for(const locale of locales){
    const rows=await pages(locale);
    const posts=await prisma.cmsPost.findMany({where:{organizationId,locale,...published()},select:{slug:true,updatedAt:true}});
    const map=new Map<string,Date|undefined>();
    for(const p of projects)if(p.path)map.set(p.path,undefined);
    for(const issue of editions)map.set("media/newsletters/"+issue.slug,undefined);
    for(const {path} of entries)if(builtIn.has(path)||related(path,rows).length)map.set(path,undefined);
    for(const row of rows)if(validPageSlug(row.slug))map.set(pagePath(row.slug),row.updatedAt);
    for(const n of await notices(locale,false,Date.now()))if(!n.legacy)map.set("work-with-us/procurement/"+n.slug,new Date(n.publish));
    for(const post of posts)if(validSlug(post.slug))map.set("media/news/"+post.slug,post.updatedAt);
    for(const job of jobs)if(validSlug(job.slug))map.set("work-with-us/careers/"+job.slug,job.updatedAt);
    for(const [path,lastModified] of map)result.push({url:origin()+urlFor(locale,path),lastModified});
  }
  return result;
}
