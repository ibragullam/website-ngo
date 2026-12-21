import "server-only";
import {cache} from "react";
import {prisma} from "@/lib/prisma";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {recordSchema,layoutSchema,publishable,type Metric,type Entry,type Layout} from "./model";

const initial:Pick<Metric,"id"|"value"|"icon"|"en"|"sw"|"fr"|"currency"|"basis">[]=[
 {id:"members",value:60000,icon:"Users",en:"Target Members",sw:"Wanachama Walengwa",fr:"Membres ciblés",currency:"",basis:""},
 {id:"projects",value:16,icon:"Projects",en:"Total Projects",sw:"Jumla ya Miradi",fr:"Total des projets",currency:"",basis:""},
 {id:"value",value:140000,icon:"Value",en:"Total Project Value",sw:"Jumla ya Thamani ya Miradi",fr:"Valeur totale des projets",currency:"$",basis:""},
 {id:"cost",value:2000,icon:"Wallet",en:"Per Member",sw:"Gharama kwa Mwanachama",fr:"Coût par membre",currency:"TZS",basis:"Joining fee"},
 {id:"regions",value:6,icon:"Map",en:"Regions Covered",sw:"Mikoa Iliyofikiwa",fr:"Régions couvertes",currency:"",basis:""}
];
export const impactData=cache(async()=>{
 const organizationId=await findCmsOrganizationId();
 const rows=await prisma.cmsSetting.findMany({where:{organizationId,key:{startsWith:"impact:"}},select:{key:true,value:true}});
 const get=(id:string)=>rows.find(r=>r.key==="impact:"+id)?.value;
 const records=initial.map((item,i):Entry=>{
  const raw=get(item.id);
  const draft:Metric={...item,order:i+1,animate:true,home:true,duration:1700,period:"",prefix:"",suffix:"",enText:"",swText:"",frText:""};
  if(raw===undefined&&publishable(draft))return {draft,live:draft,status:"Published"};
  const saved=recordSchema.safeParse(raw).data;
  if(saved&&saved.draft.id===item.id&&(!saved.live||saved.live.id===item.id&&publishable(saved.live)))return saved;
  return {draft,live:null,status:"Draft"};
 });
 const layout:Layout=layoutSchema.safeParse(get("layout")).data??{enabled:true,position:"After hero"};
 const live=records.flatMap(r=>r.live?[r.live]:[]).sort((a,b)=>a.order-b.order);
 return {records,live,layout};
});
