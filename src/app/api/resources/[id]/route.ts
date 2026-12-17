import path from "node:path";
import {readFile} from "node:fs/promises";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getCmsPrincipal} from "@/lib/cms-auth";
import {findCmsOrganizationId} from "@/features/cms/shared";
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params,missing=()=>new Response(null,{status:404,headers:{"Cache-Control":"private, no-store"}});
 if(!z.string().uuid().safeParse(id).success)return missing();
 const organizationId=await findCmsOrganizationId();
 const row=await prisma.cmsSetting.findUnique({where:{organizationId_key:{organizationId,key:"resource:"+id}}});
 if(!row)return missing();
 const doc=row.value as {visible:boolean;type:string};
 if(doc.visible!==true){
 const staff=await getCmsPrincipal();
 if(staff?.organizationId!==organizationId||!staff.permissions.has("cms:manage"))return missing();
 }
 const data=await readFile(path.join(process.cwd(),".private","cms-documents",organizationId,id)).catch(()=>null);
 if(!data)return missing();
 const pdf=doc.type==="pdf",mode=new URL(request.url).searchParams.has("preview")?"inline":"attachment";
 return new Response(new Uint8Array(data),{headers:{"Content-Type":pdf?"application/pdf":"text/plain; charset=utf-8","Content-Disposition":mode+'; filename="'+id+(pdf?'.pdf':'.txt')+'"',"Cache-Control":"private, no-store","Content-Security-Policy":"sandbox; default-src 'none'","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex"}});
}
