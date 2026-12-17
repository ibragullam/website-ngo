"use server";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {theme} from "./design";
import {validBlocks} from "./history";
import {writeCmsAudit} from "./shared";
import {isLocale} from "@/lib/locales";
import {headerMenus,pagePath} from "@/lib/navigation";
import {revalidatePath} from "next/cache";
export async function saveDesign(_:string,form:FormData){
 const p=await requireCmsPermission("cms:settings"),{organizationId}=p;
 const lang=String(form.get("lang")),publish=form.get("intent")==="publish";
 if(!isLocale(lang))return "Invalid language";
 let raw;try{raw=JSON.parse(String(form.get("design")))}catch{return "Invalid settings"}
 const result=theme.safeParse({...raw,content:form.get("content")||""});
 if(!result.success)return "Check "+result.error.issues[0].path.join(" · ")+". Use verified HTTPS links and supported block settings.";
 const data=result.data;
 if(data.custom&&(!data.content||!await validBlocks(data.content,organizationId)))return "Add a visible home section with content and check its images.";
 if(data.icon&&!await prisma.cmsMedia.findFirst({where:{organizationId,deletedAt:null,storageKey:data.icon.slice(13)}}))return "Choose an icon from your image library.";
 const pages=await prisma.cmsPage.findMany({where:{organizationId,deletedAt:null,locale:lang,status:"PUBLISHED",publishedAt:{lte:new Date()}},select:{slug:true}});
 const allowed=new Set([...headerMenus.flatMap(g=>g.links.map(l=>l.path)),...pages.map(r=>pagePath(r.slug)),"contact","donate"].map(path=>"/"+lang+"/"+path));
 if(data.links.some(l=>!allowed.has(l.path)&&!l.path.startsWith("https://")))return "Choose a published page in this language or an approved HTTPS address.";
 if(headerMenus.some(g=>!data.links.some(l=>l.enabled&&l.group===g.id)))return "Keep at least one enabled link in each menu.";
 if(new Set(data.links.map(l=>l.group+":"+l.path)).size!==data.links.length)return "Remove duplicate destinations in the same group.";
 await prisma.$transaction(async tx=>{
 for(const key of ["design-draft:"+lang,...(publish?["design:"+lang]:[])]){
 const row=await tx.cmsSetting.upsert({where:{organizationId_key:{organizationId,key}},create:{organizationId,key,value:data},update:{value:data}});
 await writeCmsAudit(tx,p,key.startsWith("design:")?"published":"saved","studio",row.id);
 }
 });
 revalidatePath("/","layout");return publish?"Published to the regular website.":"Draft saved privately.";
}
