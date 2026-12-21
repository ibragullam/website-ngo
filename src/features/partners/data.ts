import "server-only";
import {cache} from "react";
import {prisma} from "@/lib/prisma";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {defaults,seed,settingsSchema,partnerSchema,type RecordData,type Partner} from "./model";
import type {Locale} from "@/lib/locales";

export const partnerData=cache(async (l:Locale)=>{
 const organizationId=await findCmsOrganizationId();
 const prefix="partner:"+l+":";
 const rows=await prisma.cmsSetting.findMany({where:{organizationId,key:{startsWith:prefix}},select:{key:true,value:true}});
 const registry=new Map<string,RecordData>();
 for(const item of seed){
  const p:Partner={...item,alt:item.name,short:"",detail:"",website:"",start:"",end:"",relationship:"",featured:true};
  registry.set(item.id,{draft:p,live:p,status:"Published"});
 }
 const settings=(key:string)=>settingsSchema.safeParse(rows.find(r=>r.key===prefix+key)?.value).data;
 for(const row of rows){
  if(!row.key.startsWith(prefix+"item:"))continue;
  const data=row.value as RecordData;
  if(partnerSchema.safeParse(data.draft).success)registry.set(data.draft.id,data);
 }
 const records=[...registry.values()].sort((a,b)=>a.draft.order-b.draft.order);
 const published=records.flatMap(r=>r.live?[r.live]:[]).sort((a,b)=>a.order-b.order||a.name.localeCompare(b.name));
 const live=settings("published")??defaults(l);
 return {records,published,live,draft:settings("draft")??live};
});
