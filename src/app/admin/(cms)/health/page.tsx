import {access,readdir,stat} from "node:fs/promises";
import {constants} from "node:fs";
import {redirect} from "next/navigation";
import {requireCmsPermission} from "@/lib/cms-auth";
import {prisma} from "@/lib/prisma";
import {recentFailures} from "@/lib/operational-log";
import appPackage from "../../../../../package.json";

type State="Healthy"|"Warning"|"Critical"|"Disabled"|"Not Configured"|"Not Verified";
type Check=[string,State,string];

async function storage(name:string,path:string):Promise<Check>{
  try {
    await access(path,constants.R_OK|constants.W_OK|constants.X_OK);
    if(!(await stat(path)).isDirectory()) throw Error();
    return [name,"Healthy","Directory access checked. Durability untested."];
  } catch {return [name,"Warning","Missing or inaccessible directory"];}
}
async function migrations():Promise<Check>{
  try {
    const names=(await readdir("prisma/migrations")).filter(x=>/^\d+_/.test(x));
    const rows=await prisma.$queryRaw<{migration_name:string}[]>`SELECT migration_name FROM "_prisma_migrations" WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL`;
    if(!names.length)throw Error();
    const pending=names.filter(n=>!rows.some(r=>r.migration_name===n)).length;
    return ["Pending migrations",pending?"Warning":"Healthy",pending+" pending · schema drift unchecked"];
  }catch{return ["Pending migrations","Not Verified","Run migration status from the release environment"];}
}
function evidence(name:string,time?:string):Check{
  const when=Date.parse(time||"");
  return when>0&&when<=Date.now()?[name,"Not Verified","Operator reported "+new Date(when).toISOString()]:[name,"Not Verified","No dated evidence supplied"];
}
export default async function Health(){
  const principal=await requireCmsPermission("cms:settings");
  if(!principal.permissions.has("cms:users"))redirect("/admin/unauthorized");
  const env=process.env;
  const checkedAt=new Date();
  const [db,history,media,privateDocs,resumes,stale]=await Promise.all([
    prisma.$queryRaw`SELECT 1`.then(()=>true).catch(()=>false),migrations(),
    storage("Public media","public/uploads/cms"),storage("Private documents",".private/cms-documents"),
    storage("Résumés",env.RECRUITMENT_UPLOAD_DIR||".private/recruitment"),
    principal.permissions.has("recruitment:read")?prisma.recruitmentApplication.count({where:{
      organizationId:principal.organizationId,status:"SCREENING",submittedAt:{lt:new Date(checkedAt.getTime()-30*60000)}
    }}).catch(()=>null):null
  ]);
  const mail=env.EMAIL_NOTIFICATIONS_ENABLED==="true"&&env.NGO_DEMO!=="true";
  const errors=recentFailures();
  const checks:Check[]=[
    ["Application","Healthy","Running · v"+appPackage.version+" · "+env.APP_ENV],
    ["Database",db?"Healthy":"Critical",db?"Query completed":"Connection check failed"],
    history,media,privateDocs,resumes,evidence("Last successful backup",env.LAST_BACKUP_AT),
    evidence("Last restoration test",env.LAST_RESTORE_TEST_AT),
    ["Email configuration",!mail?"Disabled":env.SMTP_HOST?"Not Verified":"Not Configured",mail?"Transport not contacted":"Delivery off"],
    evidence("Email delivery",env.LAST_MAIL_TEST_AT),
    ["AI screening",env.AI_SCREENING_ENABLED==="true"&&env.APP_ENV==="production"?"Not Verified":"Disabled","Human review required"],
    ["Background jobs",stale?"Warning":"Not Verified",stale===null?"No queue data":stale+" screenings over 30 minutes · scheduler unverified"],
    ["Recent application errors",errors.length?"Warning":"Not Verified",errors.length+" retained in this process · "+(errors.at(-1)||"no sample")],
    ["Security alerts","Not Verified","No connected security event feed"]
  ];
  return <div className="cms-page"><div className="cms-page-heading"><div>
    <p className="cms-eyebrow">SYSTEM ADMINISTRATION</p><h1>System health</h1>
    <p>Checked {checkedAt.toISOString()} · Reload to refresh</p></div></div>
    <div className="studio-grid">{checks.map(([name,state,note])=>
      <section className="cms-panel studio" key={name}>
        <p className="cms-eyebrow">{state}</p><h2>{name}</h2><p style={{overflowWrap:"anywhere"}}>{note}</p>
      </section>)}</div></div>;
}
