import {notFound} from "next/navigation";
import {editions} from "@/features/newsletters/catalog";
import {Reader} from "@/features/newsletters/reader";
import {SiteLayout} from "@/components/site/site-layout";
import {isLocale} from "@/lib/locales";
import {getMessages} from "@/lib/i18n";
import {seo} from "@/lib/seo";
export const instant=false;
type Props={params:Promise<{lang:string;issue:string}>};
async function edition(params:Props["params"]){
 const {lang,issue}=await params;
 const item=editions.find(e=>e.slug===issue);
 if(!item||!isLocale(lang))notFound();
 return {item,lang,path:"media/newsletters/"+issue};
}
export async function generateMetadata({params}:Props){
 const {item,lang,path}=await edition(params);
 return seo(lang,path,item.title+" · "+item.period,item.intro,true,true,"/newsletters/"+item.slug+"/"+item.cover);
}
export default async function Newsletter({params}:Props){
 const {item,lang,path}=await edition(params);
 return <SiteLayout locale={lang} messages={getMessages(lang)} path={path} title={item.title}><Reader issue={item} l={lang}/></SiteLayout>
}
