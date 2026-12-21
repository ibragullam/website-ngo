"use server";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {writeCmsAudit} from "@/features/cms/shared";
import {revalidatePath} from "next/cache";
import {isLocale} from "@/lib/locales";
import {partnerData} from "./data";
import {partnerSchema,settingsSchema,type RecordData} from "./model";

export async function savePartner(_:string,form:FormData){
 const settings=form.get("mode")==="settings";
 const p=await requireCmsPermission(settings?"cms:settings":"cms:manage");
 const {organizationId}=p;
 const l=String(form.get("lang")),op=String(form.get("op"));
 if(!isLocale(l)||!(settings?["Publish","Draft"]:["Publish","Draft","Archive","Unpublish"]).includes(op))return "Invalid request";
 const prefix="partner:"+l+":";
 const {records,published}=await partnerData(l);
 const writes=new Map<string,RecordData|import("./model").Options>();
 if(settings){
  const result=settingsSchema.safeParse({...Object.fromEntries(form),enabled:form.has("enabled"),animate:form.has("animate"),selected:form.getAll("selected")});
  if(!result.success)return result.error.issues[0].message;
  if(result.data.selected.some(id=>!published.some(x=>x.id===id)))return "Choose published partners only.";
  writes.set("draft",result.data);
  if(op==="Publish")writes.set("published",result.data);
 }else{
  const result=partnerSchema.safeParse({...Object.fromEntries(form),featured:form.has("featured")});
  if(!result.success)return "Check "+result.error.issues[0].path.join(".")+" "+result.error.issues[0].message;
  const item=result.data,old=records.find(r=>r.draft.id===item.id);
  if(item.id==="new"||String(form.get("original"))!==(old?.draft.id??"")||
   records.some(r=>r!==old&&[r.draft,r.live].some(x=>x?.name.toLowerCase()===item.name.toLowerCase())))return "Choose a unique name and slug.";
  if(item.logo.startsWith("/uploads/")&&!await prisma.cmsMedia.findFirst({where:{organizationId,deletedAt:null,storageKey:item.logo.split("/").pop()}}))return "Choose an available image.";
  writes.set("item:"+item.id,{draft:item,live:op==="Publish"?item:op==="Draft"?old?.live??null:null,status:op==="Publish"?"Published":op==="Draft"?"Draft":op==="Archive"?"Archived":"Unpublished"});
 }
 await prisma.$transaction(async tx=>{
  for(const [suffix,value] of writes){
   const key=prefix+suffix;
   const row=await tx.cmsSetting.upsert({where:{organizationId_key:{organizationId,key}},create:{organizationId,key,value},update:{value}});
   await writeCmsAudit(tx,p,"partner."+op.toLowerCase(),"settings",row.id);
  }
 });
 revalidatePath("/","layout");
 return op==="Publish"?"Published":op==="Draft"?"Draft saved":op==="Archive"?"Archived":"Unpublished";
}
