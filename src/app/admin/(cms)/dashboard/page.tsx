import {parse} from "@/features/cms/blocks";
import {rights} from "@/features/procurement/data";
import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {requireCmsPermission} from "@/lib/cms-auth";
import {Widgets} from "@/components/cms/widgets";
export const instant=false;
export default async function Dashboard({searchParams}:{searchParams:Promise<{days?:string}>}){
 const p=await requireCmsPermission(),{organizationId}=p;
 const procurement=(await rights(p)).includes("read");
 const days=Number((await searchParams).days)||30;
 const range=[7,30,90].includes(days)?days:30;
 const now=new Date(),since=new Date(now.getTime()-range*86400000);
 const base={organizationId,deletedAt:null},live={...base,status:"PUBLISHED" as const,publishedAt:{lte:now}};
 const scheduled={...base,status:"PUBLISHED" as const,publishedAt:{gt:now}};
 const [pages,draft,planned,plannedPosts,posts,media,reviews,projects,activity,news,published,events]=await Promise.all([
 prisma.cmsPage.count({where:live}),prisma.cmsPage.count({where:{...base,status:"DRAFT"}}),prisma.cmsPage.count({where:scheduled}),prisma.cmsPost.count({where:scheduled}),prisma.cmsPost.count({where:live}),prisma.cmsMedia.count({where:base}),
 prisma.cmsSetting.count({where:{organizationId,key:{startsWith:"review:"}}}),
 prisma.project.groupBy({by:["status"],where:base,_count:true}),
 prisma.auditLog.findMany({where:{organizationId,entityType:{in:["cms.page","cms.post","cms.media","cms.studio"]},createdAt:{gte:since}},orderBy:{createdAt:"desc"},take:10,select:{action:true,entityType:true,createdAt:true,actor:{select:{name:true}}}}),
 prisma.cmsPost.count({where:{...live,publishedAt:{gte:since,lte:now}}}),prisma.cmsPage.count({where:{...live,publishedAt:{gte:since,lte:now}}}),
 prisma.cmsPage.findMany({where:{...live,slug:{startsWith:"event-"}},select:{content:true}})]);
 const values:Record<string,string|number>={"Published pages":pages,"Draft pages":draft,"Scheduled":planned+plannedPosts,"Published news":posts,"Media files":media,"Pending approvals":reviews,"Active projects":projects.find(x=>x.status==="ACTIVE")?._count??0,"Upcoming events":events.filter(e=>{const date=parse(e.content)?.find(b=>!b.hidden&&b.title==="Event date")?.text;return date&&new Date(date)>=new Date(now.toISOString().slice(0,10))}).length,"Database":"Online"};
 if(p.permissions.has("recruitment:read")){
 const where={organizationId};
 values["Active vacancies"]=await prisma.recruitmentJob.count({where:{...base,status:"PUBLISHED",OR:[{closingAt:null},{closingAt:{gte:new Date(now.toISOString().slice(0,10))}}]}});
 values["In review"]=await prisma.recruitmentApplication.count({where:{...where,status:"IN_REVIEW"}});
 values["Applications · "+range+" days"]=await prisma.recruitmentApplication.count({where:{...where,submittedAt:{gte:since}}});
 }
 return <div className="cms-page"><div className="cms-page-heading"><div><p className="cms-eyebrow">ADMINISTRATION CONSOLE</p><h1>Welcome, {p.name.split(" ")[0]}</h1><p>{p.organizationName}</p></div>
 <div className="studio-row">{p.permissions.has("cms:manage")&&<><Link className="cms-button cms-button-primary" href="/admin/cms/pages/new">+ New page</Link><Link className="cms-button cms-button-secondary" href="/admin/cms/posts/new">New post</Link></>}<Link href="/admin/cms/library">Review queue →</Link></div></div>
 <nav className="hub-shortcuts" aria-label="Management shortcuts"><Link href="/admin/website">Website management</Link><Link href="/admin/cms/library">Content management</Link>{p.permissions.has("recruitment:read")&&<Link href="/admin/recruitment">Recruitment management</Link>}{procurement&&<Link href="/admin/cms/procurement">Procurement management</Link>}</nav>
 <Widgets identity={organizationId+p.userId} values={values}/>
 <div className="studio-grid"><section className="cms-panel studio"><h2>Publishing activity</h2><div className="studio-row">{[7,30,90].map(n=><Link key={n} aria-current={range===n?"page":undefined} style={{fontWeight:range===n?800:400}} href={"/admin/dashboard?days="+n}>{n} days</Link>)}</div>
 {[["Pages",published],["News",news]].map(([k,n])=><label key={k}>{k} · {n}<progress style={{width:"100%"}} max={Math.max(1,published,news)} value={n}/></label>)}
 <h2>Project distribution</h2>{projects.map(r=><p key={r.status}>{r.status} · {r._count}</p>)}<small>Traffic and contact enquiries have no connected data source.</small></section>
 <section className="cms-panel"><h2>Recent activity</h2><ol className="cms-activity-list">{activity.map((a,i)=><li key={i}><div><strong>{a.actor?.name} · {a.action}</strong><span>{a.entityType.slice(4)}</span></div><time>{a.createdAt.toISOString().slice(0,10)}</time></li>)}</ol></section></div></div>
}
