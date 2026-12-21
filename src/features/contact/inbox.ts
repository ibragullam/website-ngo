import "server-only";
import {prisma} from "@/lib/prisma";
import {z} from "zod";

export const prefix="contact-message:";
export const routerKey="contact-routing";
export async function agents(organizationId:string){
 return prisma.user.findMany({where:{isActive:true,deletedAt:null,AND:["cms:read","cms:settings"].map(key=>({
   roleAssignments:{some:{role:{organizationId,permissions:{some:{permission:{key}}}}}}
 }))},select:{id:true,name:true},orderBy:{name:"asc"}});
}
export async function routeOwner(organizationId:string){
 const row=await prisma.cmsSetting.findUnique({where:{organizationId_key:{organizationId,key:routerKey}}});
 return z.string().uuid().safeParse(row?.value).data||"";
}
