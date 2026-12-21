"use server";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {writeCmsAudit} from "@/features/cms/shared";
import {revalidatePath} from "next/cache";
import {impactData} from "./data";
import {metric,publishable,layoutSchema,type Entry,type Layout} from "./model";

export async function saveImpact(_:string,form:FormData){
 const layout=form.get("id")==="layout";
 const p=await requireCmsPermission(layout?"cms:settings":"cms:manage");
 const {organizationId}=p;
 const op=form.get("op");
 let value:Layout|Entry;
 if(layout){
  const result=layoutSchema.safeParse({position:form.get("position"),enabled:form.has("enabled")});
  if(!result.success||op!=="Publish")return "Invalid layout";
  value=result.data;
 }else{
  if(!["Publish","Draft","Unpublish"].includes(String(op)))return "Invalid operation";
  for(const field of ["value","duration","order"])if(!String(form.get(field)??"").trim())return "Enter "+field;
  const parsed=metric.safeParse({...Object.fromEntries(form),home:form.has("home"),animate:form.has("animate")});
  if(!parsed.success)return "Check "+parsed.error.issues[0].path.join(".")+" — "+parsed.error.issues[0].message;
  const draft=parsed.data;
  if(op==="Publish"&&!publishable(draft))return "Confirm the currency code and cost basis before publishing.";
  const current=(await impactData()).records.find(r=>r.draft.id===draft.id);
  value={draft,live:op==="Publish"?draft:op==="Draft"?current?.live??null:null,status:op==="Publish"?"Published":op==="Draft"?"Draft":"Unpublished"};
 }
 const key="impact:"+form.get("id");
 await prisma.$transaction(async tx=>{
  const row=await tx.cmsSetting.upsert({where:{organizationId_key:{organizationId,key}},create:{organizationId,key,value},update:{value}});
  await writeCmsAudit(tx,p,"impact."+String(op).toLowerCase(),"settings",row.id);
 });
 revalidatePath("/","layout");
 return op==="Publish"?"Published":op==="Draft"?"Draft saved":"Unpublished";
}
