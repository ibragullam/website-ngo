import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {workflow} from "@/features/cms/workflow";
import {MarkdownContent} from "./markdown-content";
export async function History({kind,id}:{kind:"page"|"post";id:string}){
 const p=await requireCmsPermission("cms:manage");
 const organizationId=p.organizationId;
 const [rows,review,last]=await Promise.all([
 prisma.cmsSetting.findMany({where:{organizationId,key:{startsWith:"revision:"+kind+":"+id+":"}},orderBy:{updatedAt:"desc"},take:30}),
 prisma.cmsSetting.findFirst({where:{organizationId,key:"review:"+kind+":"+id}}),
 prisma.auditLog.findFirst({where:{organizationId,entityType:"cms."+kind,entityId:id},orderBy:{createdAt:"desc"},select:{actor:{select:{name:true}}}})]);
 return <form className="studio cms-panel" action={workflow}><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={id}/>
 <div className="studio-row"><button name="operation" value="duplicate">Duplicate draft</button>Last activity by {last?.actor?.name||"—"}
 {review&&<strong>Awaiting review</strong>}{review&&p.permissions.has("cms:settings")&&<>{(review.value as {by:string}).by!==p.userId&&<button name="operation" value="approve">Approve and publish</button>}<button name="operation" value="return">Return to draft</button></>}</div>
 <details><summary>Revision history · {rows.length}</summary>{rows.map(r=>{const v=r.value as {title:string;content:string};return <details key={r.id}><summary>{r.updatedAt.toISOString().slice(0,16)} UTC · {v.title}</summary><MarkdownContent content={v.content}/><label><input type="radio" name="revision" value={r.id}/> Select revision</label></details>})}
 {!!rows.length&&<button name="operation" value="revision">Restore selected content as draft</button>}</details></form>
}