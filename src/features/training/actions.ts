"use server";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {writeCmsAudit} from "@/features/cms/shared";
import {revalidatePath} from "next/cache";
import {trainingData} from "./data";
import {languages,schema,type TrainingRecord} from "./model";

export async function saveModule(_:string,form:FormData){
 const principal=await requireCmsPermission("cms:manage");
 const {organizationId}=principal;
 const op=form.get("op");
 if(op!=="Publish"&&op!=="Draft"&&op!=="Unpublish")return "Invalid operation";
 const input=Object.fromEntries(form);
 for(const l of languages){
  const group=Object.fromEntries(["title","summary","detail","alt"].map(k=>[k,form.get(l+"."+k)]));
  Object.assign(input,{[l]:group});
 }
 const parsed=schema.safeParse(input);
 if(!parsed.success)return "Check "+parsed.error.issues[0].path.join(".")+" — "+parsed.error.issues[0].message;
 const draft=parsed.data;
 const current=(await trainingData()).records.find(r=>r.draft.id===draft.id);
 if(!current)return "Unknown module";
 const key="training:"+draft.id;
 const value:TrainingRecord={draft,live:op==="Publish"?draft:op==="Draft"?current.live:null,status:op==="Publish"?"Published":op==="Draft"?"Draft":"Unpublished"};
 const saved=await prisma.$transaction(async tx=>{
  if(draft.photo.startsWith("/uploads/cms/")&&!await tx.cmsMedia.findFirst({where:{organizationId,storageKey:draft.photo.slice("/uploads/cms/".length),deletedAt:null},select:{id:true}}))return false;
  const row=await tx.cmsSetting.upsert({where:{organizationId_key:{organizationId,key}},create:{organizationId,key,value},update:{value}});
  await writeCmsAudit(tx,principal,"training."+op.toLowerCase(),"settings",row.id);
  return true;
 });
 if(!saved)return "Select an available image from the media library.";
 revalidatePath("/","layout");
 return op==="Draft"?"Draft saved":value.status;
}
