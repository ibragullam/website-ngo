import type {Prisma} from "@/generated/prisma/client";
import type {CmsPrincipal} from "@/lib/cms-auth";
import {parse,prefix} from "./blocks";
import {prisma} from "@/lib/prisma";
export async function validBlocks(content:string,organizationId:string){
 if(!content.startsWith(prefix))return true;
 const list=parse(content);
 if(!list?.some(b=>!b.hidden&&b.kind!=="Social image"&&(b.title||b.text||b.images.length||b.url)))return false;
 const keys=[...new Set(list.flatMap(b=>b.images.map(s=>s.slice(13))))];
 return !keys.length||await prisma.cmsMedia.count({where:{organizationId,deletedAt:null,storageKey:{in:keys}}})===keys.length;
}
export async function checkpoint(tx:Prisma.TransactionClient,p:CmsPrincipal,kind:string,id:string,previous:unknown,review:boolean){
 const organizationId=p.organizationId;
 if(previous)await tx.cmsSetting.create({data:{organizationId,key:"revision:"+kind+":"+id+":"+crypto.randomUUID(),value:JSON.parse(JSON.stringify(previous))}});
 const key="review:"+kind+":"+id;
 await tx.cmsSetting.deleteMany({where:{organizationId,key}});
 if(review)await tx.cmsSetting.create({data:{organizationId,key,value:{by:p.userId}}});
}
