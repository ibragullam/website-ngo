import {impactData} from "@/features/impact/data";
import {ImpactLayout} from "@/features/impact/editor";
import {partnerData} from "@/features/partners/data";
import {Settings} from "@/features/partners/editor";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {isLocale} from "@/lib/locales";
import {pagePath} from "@/lib/navigation";
import {theme,defaults} from "@/features/cms/design";
import {Designer} from "@/components/cms/designer";
export const instant=false;
export default async function Studio({searchParams}:{searchParams:Promise<{lang?:string}>}){
 const p=await requireCmsPermission("cms:settings"),{organizationId}=p;
 const l=(await searchParams).lang||"en",lang=isLocale(l)?l:"en";
 const [row,media,pages,news]=await Promise.all([
 prisma.cmsSetting.findUnique({where:{organizationId_key:{organizationId,key:"design-draft:"+lang}}}),
 prisma.cmsMedia.findMany({where:{organizationId,deletedAt:null},select:{storageKey:true,originalName:true}}),
 prisma.cmsPage.findMany({where:{organizationId,deletedAt:null,locale:lang,status:"PUBLISHED",publishedAt:{lte:new Date()}},select:{title:true,slug:true}}),
 prisma.cmsPost.findMany({where:{organizationId,deletedAt:null,locale:lang,status:"PUBLISHED",publishedAt:{lte:new Date()}},select:{title:true,slug:true}})]);
 const impact=await impactData();
 const {published,draft}=await partnerData(lang);
 const result=theme.safeParse(row?.value);
 return <div className="cms-page"><h1>Website studio</h1><Designer news={news.map(n=>({title:n.title,path:"/"+lang+"/media/news/"+n.slug}))} key={lang} owner={p.userId} lang={lang} initial={result.success?result.data:defaults(lang)} media={media.map(m=>({url:"/uploads/cms/"+m.storageKey,originalName:m.originalName}))} pages={pages.map(r=>({title:r.title,path:"/"+lang+"/"+pagePath(r.slug)}))}/><ImpactLayout key={"impact"+lang} layout={impact.layout} l={lang} items={impact.live}/><details><summary>Partnerships</summary><Settings key={"partners"+lang} initial={draft} items={published} l={lang}/></details></div>
}
