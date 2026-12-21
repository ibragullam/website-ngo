import {isLocale} from "@/lib/locales";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {partnerData} from "@/features/partners/data";
import {seed} from "@/features/partners/model";
import {Editor} from "@/features/partners/editor";
export const instant=false;
export default async function Partners({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const p=await requireCmsPermission("cms:manage");
 const {lang,edit,q="",status=""}=await searchParams;
 const l=lang&&isLocale(lang)?lang:"en";
 const {records}=await partnerData(l);
 const current=records.find(r=>r.draft.id===edit);
 const media=edit?await prisma.cmsMedia.findMany({where:{organizationId:p.organizationId,deletedAt:null},select:{originalName:true,storageKey:true}}):[];
 return <div className="cms-page"><h1>Partnerships</h1><nav className="ally-tools">
 {["en","sw","fr"].map(x=><a key={x} href={"?lang="+x}>{x.toUpperCase()}</a>)}
 <a href={"?lang="+l+"&edit=new"}>Add partner</a>
 {p.permissions.has("cms:settings")&&<a href={"/admin/content/partners/settings?lang="+l}>Homepage settings</a>}
 <a href={"/"+l+"/what-we-do/partnerships"}>View directory</a></nav>
 {edit?<Editor key={l+edit} l={l} initial={current?.draft??{id:"",name:"",category:"",logo:"",alt:"",short:"",detail:"",order:records.length+1,website:"",start:"",end:"",relationship:"",featured:true}} logos={[...seed,...media.map(m=>({logo:"/uploads/cms/"+m.storageKey,name:m.originalName}))]}/>:
 <div className="cms-panel ally-admin"><form className="ally-tools"><input type="hidden" name="lang" value={l}/><input aria-label="Search partners" name="q" defaultValue={q} placeholder="Name or category"/><select name="status" aria-label="Status" defaultValue={status}><option value="">All statuses</option>{["Published","Draft","Archived","Unpublished"].map(x=><option key={x}>{x}</option>)}</select><button>Search</button></form>
 {records.filter(r=>(!status||status===r.status)&&(r.draft.name+" "+r.draft.category).toLowerCase().includes(q.toLowerCase())).map(({draft:d,status:s,live})=><div className="studio-row" key={d.id}><strong>{d.order}. {d.name}</strong> · {d.category} · {s}{live&&s==="Draft"?" (previous version live)":""} · <a href={"?lang="+l+"&edit="+d.id}>Edit {d.name}</a></div>)}</div>}
 </div>
}
