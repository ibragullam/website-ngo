import Link from "next/link";
import {requireCmsPermission} from "@/lib/cms-auth";
import {impactData} from "@/features/impact/data";
import {ImpactEditor} from "@/features/impact/editor";
export const instant=false;
export default async function Statistics(){
 const p=await requireCmsPermission("cms:manage");
 const {records}=await impactData();
 return <div className="cms-page"><h1>Impact Statistics</h1>
 <p>Values are shared across languages. Save and publish each indicator separately. Unpublishing removes it from all public pages.</p>
 {p.permissions.has("cms:settings")&&<Link href="/admin/cms/studio">Homepage layout in Website Studio</Link>}
 <ImpactEditor records={records}/></div>
}
