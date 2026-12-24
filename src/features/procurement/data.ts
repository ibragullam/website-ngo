import "server-only";
import {prisma} from "@/lib/prisma";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {excerpt} from "@/features/cms/blocks";
import {pagePath,validPageSlug} from "@/lib/navigation";
import type {Locale} from "@/lib/locales";
import {blank,initial,roles,type Config,type RecordState} from "./model";
import {fixtures} from "./demo";
import type {CmsPrincipal} from "@/lib/cms-auth";
import {redirect} from "next/navigation";

export const keyOf=(organizationId:string,key:string)=>({organizationId_key:{organizationId,key}});
export async function rights(p:CmsPrincipal){
 if(["cms:users","cms:manage","cms:settings"].every(k=>p.permissions.has(k)))return roles["Procurement Administrator"];
 const row=await prisma.cmsSetting.findUnique({where:keyOf(p.organizationId,"proc-role:"+p.userId)});
 return typeof row?.value==="string"&&Object.hasOwn(roles,row.value)?roles[row.value as keyof typeof roles]:[];
}
export async function requireProcurement(action="read"){
 const {requireCmsPermission}=await import("@/lib/cms-auth");
 const p=await requireCmsPermission(),access=await rights(p);
 if(!access.includes(action))redirect("/admin/unauthorized");
 return {p,access};
}
export async function configuration(organizationId:string){
 const row=await prisma.cmsSetting.findUnique({where:keyOf(organizationId,"proc-config")});
 return (row?.value as unknown as Config)||initial;
}
export async function notices(lang:Locale,demo:boolean,now:number,slug?:string){
 if(demo)return fixtures(lang,now).filter(n=>!slug||n.slug===slug);
 const organizationId=await findCmsOrganizationId();
 const records=await prisma.cmsSetting.findMany({where:{organizationId,key:{startsWith:"proc-item:"},AND:[{value:{path:["live","locale"],equals:lang}},{value:{path:["live","publish"],lte:new Date(now).toISOString()}},...(slug?[{value:{path:["live","slug"],equals:slug}}]:[])]},select:{value:true}});
 const live=records.flatMap(r=>{
 const n=(r.value as unknown as RecordState).live;
 return n&&!n.demo&&n.locale===lang&&Date.parse(n.publish)<=now&&(!slug||n.slug===slug)?[n]:[];
 });
 if(slug)return live;
 const old=await prisma.cmsPage.findMany({where:{organizationId,locale:lang,deletedAt:null,status:"PUBLISHED",publishedAt:{lte:new Date(now)},OR:[{slug:{startsWith:"tender-"}},{slug:{startsWith:"consultancy-"}}]},select:{slug:true,title:true,seoDescription:true,content:true,publishedAt:true}});
 return [...live,...old.filter(r=>validPageSlug(r.slug)).map(r=>({...blank(),id:r.slug,slug:r.slug,legacy:pagePath(r.slug),locale:lang,title:r.title,category:r.slug.startsWith("tender-")?"Tender":"Consultancy",publish:r.publishedAt!.toISOString(),summary:r.seoDescription||excerpt(r.content)}))];
}
