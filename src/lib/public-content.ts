import { safeguarding } from "@/features/safeguarding/copy";
import {projects} from "./project-directory";
import {copy as partnerCopy} from "@/features/partners/model";
import {excerpt} from "@/features/cms/blocks";
import "server-only";
import {former} from "./slug-history";
import {cache} from "react";
import {notFound,permanentRedirect} from "next/navigation";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {prisma} from "./prisma";
import {collections,entry,navigation,pagePath,urlFor,validPageSlug} from "./navigation";
import {isLocale,type Locale} from "./locales";
import {getMessages} from "./i18n";

export const builtIn=new Set(["site-map","projects/locations","what-we-do/safeguarding","projects","media/newsletters","impact/statistics","what-we-do/partnerships","","who-we-are","who-we-are/about-us","who-we-are/core-values","who-we-are/history","who-we-are/mission-vision","what-we-do","what-we-do/programs","what-we-do/our-approach","impact","work-with-us","work-with-us/careers","work-with-us/procurement","media","media/news","contact","donate"]);
export const published=()=>({status:"PUBLISHED" as const,deletedAt:null,publishedAt:{lte:new Date()}});
export const pages=cache(async(locale:Locale)=>prisma.cmsPage.findMany({
  where:{organizationId:await findCmsOrganizationId(),locale,...published()},
  select:{slug:true,title:true,updatedAt:true},orderBy:{publishedAt:"desc"}
}));
export function related(path:string,rows:Awaited<ReturnType<typeof pages>>){
  const prefix=path==="projects/ongoing"?"projects/ongoing-":path==="projects/completed"?"projects/completed-":
    Object.hasOwn(collections,path)?path+"/":null;
  return rows.filter(r=>prefix&&validPageSlug(r.slug)&&pagePath(r.slug).startsWith(prefix)&&!entry(pagePath(r.slug)));
}
export const resolveContent=cache(async(lang:string,path:string)=>{
  if(!isLocale(lang)||path==="staff-hub")notFound();
  const item=entry(path);
  const project=projects.find(p=>p.path===path);
  const parent=path.split("/").slice(0,-1).join("/");
  const last=path.split("/").at(-1)!;
  const rows=await pages(lang);
  const row=rows.find(r=>validPageSlug(r.slug)&&pagePath(r.slug)===path);
  if(!row&&!item&&!project){
    if(!parent&&validPageSlug(last)&&rows.some(r=>r.slug===last))permanentRedirect(urlFor(lang,pagePath(last)));
    return former("page",lang,path);
  }
  const page=row?await prisma.cmsPage.findFirst({where:{organizationId:await findCmsOrganizationId(),locale:lang,slug:row.slug,...published()},
    select:{title:true,content:true,seoTitle:true,seoDescription:true,featuredMedia:{select:{storageKey:true,altText:true}}}}):null;
  if(!page&&!item&&!project)notFound();
  const title=page?.title??project?.title??item!.label[lang];
  const group=navigation.find(g=>g.path===path);
  const links=group?.children.filter(c=>c.path!==path)??[];
  const records=related(path,rows);
  const m=getMessages(lang);
  const descriptions:Record<string,string>={
    "site-map":{en:"Find projects, news, reports, job openings and contact details in one directory.",sw:"Tafuta miradi, habari, ripoti, nafasi za kazi na mawasiliano.",fr:"Retrouvez les projets, les actualit\u00e9s, les rapports, les offres d’emploi et les coordonn\u00e9es."}[lang],
    projects:{en:"Explore our work with women, young people and rural entrepreneurs across Tanzania.",sw:"Gundua kazi yetu na wanawake, vijana na wajasiriamali wa vijijini nchini Tanzania.",fr:"Découvrez nos projets avec les femmes, les jeunes et les entrepreneurs ruraux en Tanzanie."}[lang],
    "media/newsletters":{en:"Read Hand in Hand Eastern Africa Tanzania newsletters, explore field photographs and download complete editions.",sw:"Soma vijarida vya Hand in Hand Eastern Africa Tanzania, tazama picha na pakua matoleo kamili.",fr:"Consultez les lettres d’information de Hand in Hand Eastern Africa Tanzania, les photos et les éditions complètes."}[lang],
    "what-we-do/safeguarding":safeguarding[lang].lead,
    "what-we-do/partnerships":partnerCopy[lang].intro,
    "who-we-are":m.home.description+" "+m.about.valuesDescription,"who-we-are/mission-vision":m.home.missionDescription,
    "who-we-are/history":m.about.storyFirst,"who-we-are/core-values":m.about.valuesDescription,
    "what-we-do":m.home.areasDescription,"what-we-do/our-approach":m.programs.introDescription,
    "impact/statistics":m.home.impactDescription,
    impact:m.home.impactDescription,
    "work-with-us":m.home.joinDescription,media:{en:"Browse news, events, photographs, videos and publications from the organization.",sw:"Pitia habari, matukio, picha, video na machapisho ya shirika.",fr:"Parcourez les actualités, événements, photos, vidéos et publications de l’organisation."}[lang],
    donate:{en:"Contact the team to confirm how to contribute before sending funds. This website does not collect payments or bank details.",sw:"Wasiliana na timu kuthibitisha njia ya kuchangia kabla ya kutuma fedha. Tovuti hii haipokei malipo wala taarifa za benki.",fr:"Contactez notre équipe pour confirmer les modalités de don. Ce site ne collecte ni paiements ni coordonnées bancaires."}[lang]
  };
  const guide={en:"Contact our team about",sw:"Wasiliana na timu yetu kuhusu",fr:"Contactez notre équipe au sujet de"}[lang];
  const description=page?.seoDescription||(page&&excerpt(page.content))||descriptions[path]||
    (records.length?records.slice(0,3).map(r=>r.title).join(" · "):guide+" "+title+".");
  return {lang,title,description,links,records,page,parent,index:!!project||!!page||builtIn.has(path)||!!records.length};
});
