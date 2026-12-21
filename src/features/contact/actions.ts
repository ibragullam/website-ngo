"use server";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {writeCmsAudit} from "@/features/cms/shared";
import {revalidatePath} from "next/cache";
import {contactSchema,toggles,states,type Letter} from "./model";
import {agents,prefix,routerKey} from "./inbox";
import {z} from "zod";

export async function saveContact(_:string,form:FormData){
 const p=await requireCmsPermission("cms:settings");
 const {organizationId}=p;
 const parsed=contactSchema.safeParse({...Object.fromEntries(form),
  ...Object.fromEntries(Object.keys(toggles).map(k=>[k,form.has(k)])),
  categories:[...new Set(String(form.get("categories")||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean))]});
 if(!parsed.success)return "Check "+String(parsed.error.issues[0].path[0]||"settings")+" — "+parsed.error.issues[0].message;
 const {phone,email,...other}=parsed.data;
 const owner=String(form.get("owner")||"");
 if((owner||other.notify)&&!(await agents(organizationId)).some(a=>a.id===owner))return "Choose an authorized assignee or disable internal notifications.";
 try{
  await prisma.$transaction(async tx=>{
   for(const [key,value] of Object.entries({"contact-profile":other,contactEmail:email,contactPhone:phone,[routerKey]:owner})){
    await tx.cmsSetting.upsert({where:{organizationId_key:{organizationId,key}},create:{organizationId,key,value},update:{value}});
   }
   await writeCmsAudit(tx,p,"contact.updated","settings",organizationId);
  });
 }catch{return "Settings could not be saved. Try again."}
 revalidatePath("/","layout");
 return "Changes saved.";
}

export async function updateMessage(_:string,form:FormData){
 const p=await requireCmsPermission("cms:settings");
 const {organizationId}=p;
 const parsed=z.object({id:z.uuid(),status:z.enum(states),note:z.string().trim().max(1500),owner:z.union([z.literal(""),z.uuid()]),stamp:z.iso.datetime()}).safeParse(Object.fromEntries(form));
 if(!parsed.success)return "Check message fields.";
 const {id,owner,status,note,stamp}=parsed.data;
 if(owner&&!(await agents(organizationId)).some(a=>a.id===owner))return "Select an authorized staff member.";
 try{
  const ok=await prisma.$transaction(async tx=>{
   const where={id,organizationId,key:{startsWith:prefix},updatedAt:new Date(stamp)};
   const row=await tx.cmsSetting.findFirst({where});
   if(!row)return false;
   const data=row.value as Letter;
   const notes=note?[...data.notes,{by:p.name,at:new Date().toISOString(),text:note}]:data.notes;
   const change=await tx.cmsSetting.updateMany({where,data:{value:{...data,owner,status,notes}}});
   if(!change.count)return false;
   const action=[status,owner!==data.owner?"assignment changed":"",note?"note added":""].filter(Boolean).join(" · ");
   await writeCmsAudit(tx,p,action,"contact",id);
   return true;
  });
  if(!ok)return "This message changed. Reload before editing.";
 }catch{return "Update failed. Try again."}
 revalidatePath("/admin/contact-messages");
 return "Message updated.";
}
