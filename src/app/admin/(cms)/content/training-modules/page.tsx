import Link from "next/link";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {trainingData} from "@/features/training/data";
import {photos} from "@/features/training/model";
import {ModuleEditor} from "@/features/training/editor";

export const instant=false;
export default async function Modules(){
 const {organizationId}=await requireCmsPermission("cms:manage");
 const [{records},media]=await Promise.all([trainingData(),prisma.cmsMedia.findMany({where:{organizationId,deletedAt:null},select:{storageKey:true,originalName:true}})]);
 const images=[...photos.map((src,i)=>({src,name:["Group discussion","Growers","Sunflower oil enterprise","Financial records"][i]})),
 ...media.filter(m=>/^[\w-]+\.(webp|png|jpe?g)$/i.test(m.storageKey)).map(m=>({src:"/uploads/cms/"+m.storageKey,name:m.originalName}))];
 return <div className="cms-page"><h1>Training Modules</h1>
  <p>Publish each module to the homepage and Our Approach in all languages. Drafts keep the current public version. Upload new photos in Media library before editing.</p>
  <div className="ally-tools"><Link href="/admin/cms/media">Media library</Link><Link href="/en/what-we-do/our-approach#training-modules">View training modules</Link></div>
  {[...records].sort((a,b)=>a.draft.order-b.draft.order).map(item=><ModuleEditor key={item.draft.id} item={item} images={images}/>)}
 </div>
}
