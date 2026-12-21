import {requireCmsPermission} from "@/lib/cms-auth";
import {isLocale} from "@/lib/locales";
import {partnerData} from "@/features/partners/data";
import {Settings} from "@/features/partners/editor";
export const instant=false;
export default async function PartnerSettings({searchParams}:{searchParams:Promise<{lang?:string}>}){
 await requireCmsPermission("cms:settings");
 const lang=(await searchParams).lang||"en",l=isLocale(lang)?lang:"en";
 const {published,draft}=await partnerData(l);
 return <div className="cms-page"><h1>Partnerships · {l}</h1><a href={"/admin/content/partners?lang="+l}>Manage partners</a><Settings key={l} initial={draft} items={published} l={l}/></div>
}
