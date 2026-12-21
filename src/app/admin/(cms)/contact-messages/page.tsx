import Link from "next/link";
import {notFound} from "next/navigation";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {agents,prefix} from "@/features/contact/inbox";
import {Manage} from "@/features/contact/admin";
import {states,type Letter} from "@/features/contact/model";
import {getPublicCmsSettings} from "@/lib/cms-public";
import {z} from "zod";

export const instant=false;
const path="/admin/contact-messages";
export default async function Inbox({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const {organizationId}=await requireCmsPermission("cms:settings");
 const params=await searchParams;
 const read=(k:string)=>String(params[k]||"").trim().slice(0,100);
 const id=read("id"),q=read("q"),status=read("status"),category=read("category");
 const base={organizationId,key:{startsWith:prefix}};
 if(id){
  if(!z.uuid().safeParse(id).success)notFound();
  const item=await prisma.cmsSetting.findFirst({where:{...base,id}});
  if(!item)notFound();
  const m=item.value as Letter;
  const [people,events]=await Promise.all([agents(organizationId),prisma.auditLog.findMany({where:{organizationId,entityType:"cms.contact",entityId:id},orderBy:{createdAt:"desc"},take:50,select:{action:true,createdAt:true,id:true,actor:{select:{name:true}}}})]);
  return <div className="cms-page contact-admin">
   <Link href={path}>← Contact messages</Link><header className="cms-page-heading"><h1>{m.category}</h1></header>
   <div className="studio-grid"><article className="cms-panel studio"><h2>{m.name}</h2>
    <p>{m.company} · {m.locale.toUpperCase()} · {m.received}</p>
    <a href={"mailto:"+m.email}>{m.email}</a><p>{m.phone}</p><p style={{whiteSpace:"pre-wrap"}}>{m.message}</p>
    <h2>Internal notes</h2>{m.notes.map((n,i)=><p key={i}><strong>{n.by} · {n.at}</strong><br/>{n.text}</p>)}
   </article><section className="cms-panel studio"><Manage id={id} message={m} people={people} stamp={item.updatedAt.toISOString()}/>
    <h2>Audit history</h2>{events.map(e=><p key={e.id}>{e.createdAt.toISOString()} · {e.actor?.name||"Inbox"} · {e.action}</p>)}</section></div>
  </div>
 }
 const page=Math.min(10000,Math.max(1,parseInt(read("page"))||1));
 const filter=(field:string,value:string)=>({value:{path:[field],equals:value}});
 const query={...base,AND:[...(status?[filter("status",status)]:[]),...(category?[filter("category",category)]:[]),
  ...(q?[{OR:["name","company","category","message","email"].map(k=>({value:{path:[k],string_contains:q,mode:"insensitive" as const}}))}]:[])]};
 const [counts,rows,{contact}]=await Promise.all([Promise.all(["",...states].map(s=>prisma.cmsSetting.count({where:s?{...base,...filter("status",s)}:base}))),
  prisma.cmsSetting.findMany({where:query,orderBy:{updatedAt:"desc"},take:21,skip:(page-1)*20,select:{id:true,value:true}}),getPublicCmsSettings()]);
 const href=(n:number)=>path+"?"+new URLSearchParams({q,status,category,page:String(n)});
 return <div className="cms-page contact-admin"><header className="cms-page-heading"><h1>Contact messages</h1><Link href="/admin/website/contact-settings">Contact settings</Link></header>
  <div className="studio-grid">{["Total",...states].map((s,i)=><div className="studio-tile" key={s}>{s} <b>{counts[i]}</b></div>)}</div>
  <form className="studio-row"><input className="cms-input" aria-label="Search messages" placeholder="Search messages" name="q" defaultValue={q}/>
   <select className="cms-input" name="status" aria-label="Status" defaultValue={status}><option value="">All statuses</option>{states.map(s=><option key={s}>{s}</option>)}</select>
   <select className="cms-input" name="category" aria-label="Category" defaultValue={category}><option value="">All subjects</option>{contact.categories.map(s=><option key={s}>{s}</option>)}</select>
   <button className="cms-button cms-button-primary">Filter</button><Link href={path}>Clear</Link></form>
  <section className="cms-panel studio">{rows.length===0&&<p>No matching messages.</p>}{rows.slice(0,20).map(row=>{
   const m=row.value as Letter;
   return <Link className="contact-row" key={row.id} href={path+"?id="+row.id}><b>{m.category}</b> · {m.name} · {m.received.slice(0,10)} · {m.status}</Link>
  })}</section><div className="studio-row">{page>1&&<Link href={href(page-1)}>Previous</Link>}{rows.length>20&&<Link href={href(page+1)}>Next</Link>}</div>
 </div>
}
