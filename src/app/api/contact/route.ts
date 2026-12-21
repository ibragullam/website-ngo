import {createHmac} from "node:crypto";
import {getPublicCmsSettings} from "@/lib/cms-public";
import {isSameOriginMutation} from "@/lib/recruitment-api";
import {enquiry,type Letter} from "@/features/contact/model";
import {agents,prefix,routeOwner} from "@/features/contact/inbox";
import {allowRecruitmentAttempt} from "@/features/recruitment/rate-limit";
import {findCmsOrganizationId,isUniqueConstraintError} from "@/features/cms/shared";
import {prisma} from "@/lib/prisma";
import {logFailure} from "@/lib/operational-log";

function reply(status:number,code:string){
 return Response.json({code},{status,headers:{"Cache-Control":"no-store"}});
}
export async function POST(request:Request){
 if(process.env.NGO_DEMO==="true"||!isSameOriginMutation(request))return reply(403,"disabled");
 if(request.headers.get("content-type")?.split(";")[0]!=="application/json")return reply(415,"invalid");
 const length=Number(request.headers.get("content-length"));
 if(!length||length>24000)return reply(413,"invalid");
 const parsed=enquiry.safeParse(await request.json().catch(()=>null));
 if(!parsed.success)return reply(400,"invalid");
 const {name,email,company,phone,message,category,locale}=parsed.data;
 try{
  const [org,{contact,maintenanceMode}]=await Promise.all([findCmsOrganizationId(),getPublicCmsSettings()]);
  if(maintenanceMode||!contact.form)return reply(403,"disabled");
  if(!contact.categories.includes(category))return reply(400,"invalid");
  const ip=request.headers.get("x-real-ip")||"local";
  if(!await allowRecruitmentAttempt("contact-source",org+":"+ip,50,600000)||
     !await allowRecruitmentAttempt("contact-email",org+":"+email,5,600000))return reply(429,"limit");
  const token=createHmac("sha256",process.env.AUTH_SECRET!).update(JSON.stringify([org,email,category,message])).digest("hex");
  const now=Date.now();
  const assigned=await routeOwner(org);
  const owner=assigned&&(await agents(org)).some(a=>a.id===assigned)?assigned:"";
  const data:Letter={name,email,company,phone,message,category,locale,received:new Date(now).toISOString(),status:"Unread",owner,notes:[]};
  const result=await prisma.$transaction(async tx=>{
    const recent=await tx.cmsSetting.findFirst({where:{organizationId:org,key:{startsWith:prefix+token+":"},updatedAt:{gte:new Date(now-600000)}}});
    if(recent&&Date.parse((recent.value as Letter).received)>now-600000)return false;
    const saved=await tx.cmsSetting.create({data:{organizationId:org,key:prefix+token+":"+Math.floor(now/600000),value:data}});
    await tx.auditLog.create({data:{organizationId:org,action:"received",entityType:"cms.contact",entityId:saved.id}});
    if(owner&&contact.notify)await tx.notification.create({data:{organizationId:org,userId:owner,title:"Contact inbox",body:"New enquiry assigned. Open Contact messages."}});
    return true;
  },{isolationLevel:"Serializable"});
  return result?reply(201,"ok"):reply(409,"duplicate");
 }catch(error){
  if(isUniqueConstraintError(error))return reply(409,"duplicate");
  logFailure("Contact intake unavailable",error);
  return reply(503,"failed");
 }
}
