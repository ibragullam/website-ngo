"use server";
import {requireProcurement} from "@/features/procurement/data";
import path from "node:path";
import {randomUUID} from "node:crypto";
import {mkdir,writeFile,unlink} from "node:fs/promises";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {writeCmsAudit} from "./shared";
import {z} from "zod";
import {revalidatePath} from "next/cache";
export async function uploadDocument(_:string,form:FormData){
 const p=form.get("purpose")==="procurement"?(await requireProcurement("documents")).p:await requireCmsPermission("cms:manage");
 const file=form.get("document");
 if(!(file instanceof File)||!file.size||file.size>5242880)return "Choose a PDF or plain text file up to 5 MB.";
 const data=Buffer.from(await file.arrayBuffer());
 const pdf=file.type==="application/pdf"&&/\.pdf$/i.test(file.name);
 if(pdf){
 const s=data.toString("latin1");
 if(!/^%PDF-(1\.[0-7]|2\.0)/.test(s)||!s.trimEnd().endsWith("%%EOF")||/\/(JavaScript|JS|Launch|OpenAction|EmbeddedFile|RichMedia|XFA|AA)\b/i.test(s))return "Invalid or interactive PDF. Export a flat document.";
 }else{
 if(file.type!=="text/plain"||!file.name.toLowerCase().endsWith(".txt")||data.includes(0))return "Only PDF and UTF-8 text are allowed.";
 try{new TextDecoder("utf-8",{fatal:true}).decode(data)}catch{return "Invalid UTF-8 text."}
 }
 const id=randomUUID(),dir=path.join(process.cwd(),".private","cms-documents",p.organizationId);
 await mkdir(dir,{recursive:true});
 const location=path.join(dir,id);
 await writeFile(location,data,{flag:"wx"});
 try{await prisma.$transaction(async tx=>{
 await tx.cmsSetting.create({data:{organizationId:p.organizationId,key:"resource:"+id,value:{name:path.basename(file.name).slice(0,150),type:pdf?"pdf":"txt",size:file.size,visible:false,uploaded:new Date().toISOString(),tags:String(form.get("tags")||"").slice(0,150)}}});
 await writeCmsAudit(tx,p,"uploaded","resource",id);
 })}catch(e){await unlink(location);throw e}
 revalidatePath("/admin/cms/media");return "Stored privately. Review before release.";
}
export async function releaseDocument(form:FormData){
 const p=await requireCmsPermission("cms:settings"),organizationId=p.organizationId;
 const id=z.string().uuid().parse(form.get("id")),visible=form.get("visibility")==="publish";
 if(visible&&form.get("verified")!=="on")return;
 const where={organizationId_key:{organizationId,key:"resource:"+id}};
 await prisma.$transaction(async tx=>{
 const row=await tx.cmsSetting.findUniqueOrThrow({where});
 await tx.cmsSetting.update({where,data:{value:{...row.value as Record<string,string>,visible}}});
 await writeCmsAudit(tx,p,visible?"published":"withdrawn","resource",id);
 });
 revalidatePath("/admin/cms/media");
}

export async function describeImage(form:FormData){
 const p=await requireCmsPermission("cms:manage"),organizationId=p.organizationId,id=z.string().uuid().parse(form.get("id"));
 const altText=z.string().trim().max(180).parse(form.get("alt")),folder=z.string().trim().min(1).max(60).parse(form.get("folder"));
 const key="image:"+id,value={tags:String(form.get("tags")||"").slice(0,180),caption:String(form.get("caption")||"").slice(0,300)};
 await prisma.$transaction(async tx=>{
 await tx.cmsMedia.update({where:{id,organizationId,deletedAt:null},data:{altText,folder}});
 await tx.cmsSetting.upsert({where:{organizationId_key:{organizationId,key}},create:{organizationId,key,value},update:{value}});
 await writeCmsAudit(tx,p,"described","media",id);
 });revalidatePath("/admin/cms/media");
}
