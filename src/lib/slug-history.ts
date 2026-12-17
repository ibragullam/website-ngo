import "server-only";
import type {Prisma} from "@/generated/prisma/client";
import {permanentRedirect,notFound} from "next/navigation";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {activeJobs} from "@/features/recruitment/data";
import {prisma} from "./prisma";
import {urlFor,pagePath,validSlug,validPageSlug} from "./navigation";
import {isLocale,type Locale} from "./locales";

type Kind="page"|"post"|"job";
const key=(kind:Kind,locale:string,path:string)=>["url-history",kind,kind==="job"?"all":locale,path].join(":");
type Previous={id:string;slug:string;locale?:string;publishedAt:Date|null};
export async function protectSlug(tx:Prisma.TransactionClient,organizationId:string,kind:Kind,locale:string,slug:string,old?:Previous|null){
  const path=(s:string)=>kind==="page"?pagePath(s):s;
  const next=key(kind,locale,path(slug));
  const before=old&&key(kind,old.locale||locale,path(old.slug));
  if(before===next)return;
  if(await tx.cmsSetting.findUnique({where:{organizationId_key:{organizationId,key:next}},select:{id:true}}))throw Error("Reserved former URL");
  if(old?.publishedAt&&before){
    await tx.cmsSetting.create({data:{organizationId,key:before,value:old.id}});
  }
}
export async function formerTarget(kind:Kind,lang:Locale,path:string,apply=false):Promise<string|null>{
  const organizationId=await findCmsOrganizationId();
  const id=(await prisma.cmsSetting.findUnique({where:{organizationId_key:{organizationId,key:key(kind,lang,path)}},select:{value:true}}))?.value;
  if(typeof id!=="string"||!/^[-a-f0-9]{36}$/i.test(id))return null;
  if(kind==="job"){
    const job=await prisma.recruitmentJob.findFirst({where:{...activeJobs(),id,organizationId},select:{slug:true}});
    if(job&&validSlug(job.slug)&&job.slug!==path)return (urlFor(lang,"work-with-us/careers/"+job.slug+(apply?"/apply":"")));
    return null;
  }
  const args={where:{id,organizationId,status:"PUBLISHED" as const,publishedAt:{lte:new Date()},deletedAt:null},select:{slug:true,locale:true}};
  const item=kind==="post"?await prisma.cmsPost.findFirst(args):await prisma.cmsPage.findFirst(args);
  if(!item||!isLocale(item.locale)||!(kind==="post"?validSlug:validPageSlug)(item.slug))return null;
  const target=kind==="post"?item.slug:pagePath(item.slug);
  if(target===path&&lang===item.locale)return null;
  return (urlFor(item.locale,(kind==="post"?"media/news/":"")+target));
}

export async function former(kind:Kind,lang:Locale,path:string,apply=false):Promise<never>{
  const target=await formerTarget(kind,lang,path,apply);
  if(target)permanentRedirect(target);
  notFound();
}
