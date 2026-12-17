import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {requireCmsPermission} from "@/lib/cms-auth";
import {modules} from "@/features/cms/blocks";
import {workflow} from "@/features/cms/workflow";
export const instant=false;
export default async function Library({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const p=await requireCmsPermission(),{organizationId}=p,params=await searchParams;
 const kind=modules.includes(params.kind)?params.kind:"",q=String(params.q||"").slice(0,100),view=params.view||"",page=Math.max(1,Math.min(50000,parseInt(params.page)||1));
 const can=p.permissions.has("cms:manage");
 const reviews=await prisma.cmsSetting.findMany({where:{organizationId,key:{startsWith:"review:"}},select:{key:true}});
 const ready=reviews.map(r=>r.key.split(":")[2]);
 const where={organizationId,deletedAt:view==="trash"?{not:null}:null,
 ...(view==="review"?{id:{in:ready}}:view==="scheduled"?{publishedAt:{gt:new Date()}}:view==="draft"?{status:"DRAFT" as const}:{}),
 ...(kind?{slug:{startsWith:kind+"-"}}:{}),
 ...(q?{OR:[{title:{contains:q,mode:"insensitive" as const}},{content:{contains:q,mode:"insensitive" as const}},{slug:{contains:q,mode:"insensitive" as const}}]}:{})};
 const select={id:true,title:true,slug:true,locale:true,status:true,publishedAt:true,author:{select:{name:true}}};
 const args={where,select,skip:(page-1)*16,take:17,orderBy:params.sort==="name"?{title:"asc" as const}:{updatedAt:"desc" as const}};
 const [rows,posts]=await Promise.all([prisma.cmsPage.findMany(args),!kind&&["trash","review","scheduled"].includes(view)?prisma.cmsPost.findMany(args):[]]);
 function url(n:number){return "?"+new URLSearchParams({kind,q,view,sort:params.sort||"",page:String(n)})}
 return <div className="cms-page studio"><div className="cms-page-heading"><h1>Content library</h1>{can&&<Link className="cms-button cms-button-primary" href={"/admin/cms/pages/new?kind="+kind}>Create {kind||"page"}</Link>}</div>
 <div className="studio-row"><Link href="/admin/cms/library?view=review">Review queue ({reviews.length})</Link><Link href="?view=scheduled">Scheduled</Link><Link href="?view=trash">Trash</Link><Link href="/admin/cms/posts">News</Link>{p.permissions.has("recruitment:read")&&<Link href="/admin/recruitment">Staff recruitment ↗</Link>}</div>
 <form className="studio-row"><input name="q" defaultValue={q} placeholder="Title, year, region or keyword" aria-label="Search content"/>
 <select name="kind" defaultValue={kind} aria-label="Collection"><option value="">All pages</option>{modules.map(m=><option key={m}>{m}</option>)}</select>
 <select name="view" defaultValue={view} aria-label="Workflow"><option value="">All current</option>{["review","scheduled","draft","trash"].map(x=><option key={x}>{x}</option>)}</select>
 <select name="sort" defaultValue={params.sort} aria-label="Order"><option value="recent">Last updated</option><option value="name">Title</option></select><button>Apply filters</button></form>
 {!rows.length&&!posts.length&&<p>No matching content.</p>}
 {([["page",rows],["post",posts]] as const).map(([type,records])=>records.slice(0,16).map(r=><article className="studio-tile" key={r.id}><div className="studio-row">
 <b>{r.locale.toUpperCase()} · {type}</b>{can&&view!=="trash"?<Link href={"/admin/cms/"+type+"s/"+r.id}>{r.title} →</Link>:r.title}
 <small>{r.author.name} · {ready.includes(r.id)?"REVIEW":r.publishedAt&&r.publishedAt>new Date()?"SCHEDULED":r.status} {r.publishedAt?.toISOString().slice(0,16)}</small>
 {view==="trash"&&can&&<form action={workflow}><input type="hidden" name="id" value={r.id}/><input type="hidden" name="kind" value={type}/><button name="operation" value="restore">Restore draft</button></form>}</div></article>))}
 <div className="studio-row">{page>1&&<Link href={url(page-1)}>Previous</Link>}Page {page}{Math.max(rows.length,posts.length)>16&&<Link href={url(page+1)}>Next</Link>}</div>
 <section className="cms-panel"><h2>Start from a template</h2><div className="studio-row">{modules.map(m=><Link key={m} href={can?"/admin/cms/pages/new?kind="+m:"?kind="+m}>{m}</Link>)}</div></section></div>
}