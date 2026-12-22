"use server";
import {readSource} from "../news/data";
import {sourceDate} from "../news/model";
import { approvedTime } from "@/lib/publishing-time";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {writeCmsAudit} from "./shared";
import {checkpoint} from "./history";
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";
import {z} from "zod";
export async function workflow(form:FormData){
 const action=z.enum(["duplicate","restore","revision","approve","return"]).parse(form.get("operation"));
 const p=await requireCmsPermission(action==="approve"||action==="return"?"cms:settings":"cms:manage");
 if(!p.permissions.has("cms:manage"))redirect("/admin/unauthorized");
 const {organizationId}=p,id=z.string().uuid().parse(form.get("id")),kind=z.enum(["page","post"]).parse(form.get("kind"));
 const target=await prisma.$transaction(async tx=>{
 const where={id,organizationId,deletedAt:action==="restore"?{not:null}:null};
 const row=kind==="page"?await tx.cmsPage.findFirst({where}):await tx.cmsPost.findFirst({where});
 if(!row)return;
 let result=id;
 if(action==="duplicate"){
 const {locale,title,content,seoTitle,seoDescription,featuredMediaId}=row;
 const data={organizationId,authorId:p.userId,locale,title:title.slice(0,150)+" (copy)",slug:row.slug.slice(0,160)+"-copy-"+crypto.randomUUID().slice(0,8),content,seoTitle,seoDescription,featuredMediaId};
 result=(kind==="page"?await tx.cmsPage.create({data}):await tx.cmsPost.create({data})).id;
 }else{
 if(action==="approve"||action==="return"){
 const review=await tx.cmsSetting.findFirst({where:{organizationId,key:"review:"+kind+":"+id}});
 if(!review||row.status!=="DRAFT"||action==="approve"&&(review.value as {by:string}).by===p.userId)return;
 }
 let fields={};
 if(action==="revision"){
 const rev=await tx.cmsSetting.findFirst({where:{organizationId,id:z.string().uuid().parse(form.get("revision")),key:{startsWith:"revision:"+kind+":"+id+":"}}});
 if(!rev)return;
 const {title,content,seoTitle,seoDescription,featuredMediaId}=rev.value as unknown as typeof row;
 fields={title,content,seoTitle,seoDescription,featuredMediaId};
 }
 await checkpoint(tx,p,kind,id,row,false);
 const source=kind==="post"?await readSource(tx,organizationId,id):undefined;
 const data={...fields,status:action==="approve"?"PUBLISHED" as const:"DRAFT" as const,publishedAt:source?sourceDate(source):action==="approve"?approvedTime(row.publishedAt):null,deletedAt:null};
 if(kind==="page")await tx.cmsPage.update({where:{id,organizationId},data});else await tx.cmsPost.update({where:{id,organizationId},data});
 }
 await writeCmsAudit(tx,p,action,kind,result);return result;
 },{isolationLevel:"Serializable"});
 revalidatePath("/","layout");
 if(target)redirect("/admin/cms/"+kind+"s/"+target);
}
