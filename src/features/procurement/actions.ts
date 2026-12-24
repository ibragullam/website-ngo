"use server";
import {notify} from "./supply";
import { parseMinute } from "@/lib/publishing-time";
import {randomUUID} from "node:crypto";
import {z} from "zod";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {prisma} from "@/lib/prisma";
import {validSlug} from "@/lib/navigation";
import {validBlocks} from "@/features/cms/history";
import {writeCmsAudit} from "@/features/cms/shared";
import {requireProcurement,keyOf} from "./data";
import {recordAllowed,noticeAllowed,admin,roles,methods,initial,blank,type RecordState,type Config,type Attachment} from "./model";

function value(f:FormData,k:string){return String(f.get(k)||"").trim()}
function date(v:string){
 if(!v)return "";
 const t=parseMinute(v,"EAT");
 if(!t)throw Error("date");
 return t.toISOString()
}
const word=z.string().trim().min(1).max(150);
const input=z.object({title:word,slug:z.string().max(120).refine(v=>validSlug(v)&&!["categories","awards","archive","prequalification"].includes(v)),ref:word.regex(/^[a-z0-9][a-z0-9 ./_-]*$/i),locale:z.enum(["en","fr","sw"]),category:word,
 summary:z.string().max(550),content:z.string().max(50000),location:z.string().max(160),publish:z.string(),open:z.string(),close:z.string(),method:z.enum(methods),
 destination:z.string().max(450),instructions:z.string().max(5000),clarification:z.string().max(2000),seoTitle:z.string().max(160),seoDescription:z.string().max(300)});
const permissions:Record<string,string>={save:"edit",submit:"edit",duplicate:"create",review:"review",approve:"approve",publish:"publish",withdraw:"publish",restore:"edit",archive:"publish",cancel:"publish",award:"award",extend:"extend",clarify:"publish",assess:"review",return:"review",revision:"edit"};
export async function changeNotice(_:string,f:FormData){
 const op=value(f,"op"),id=value(f,"id");
 if(!Object.hasOwn(permissions,op)||id&&!z.string().uuid().safeParse(id).success)return "Invalid request.";
 const {p,access}=await requireProcurement(!id&&["save","submit"].includes(op)?"create":permissions[op]);
 const organizationId=p.organizationId,now=new Date().toISOString(),note=value(f,"note").slice(0,3000);
 let target="";
 try{
 const error=await prisma.$transaction(async tx=>{
 const get=async(key:string)=>(await tx.cmsSetting.findUnique({where:keyOf(organizationId,key)}))?.value;
 const old=await get("proc-item:"+id) as unknown as RecordState|undefined;
 if(old&&!recordAllowed(access,old))return "This notice is outside your role.";
 if(id&&!old||old&&old.version!==Number(f.get("version")))return "This record changed. Reload before continuing.";
 const fresh=!id||op==="duplicate";
 if(!access.includes(permissions[op])&&id)return "Missing permission.";
 if(!old&&!["save","submit"].includes(op))return "Choose an existing notice.";
 const key=fresh?randomUUID():id;
 let n=old?.draft||blank(),stage=old?.stage||"Draft",live=old?.live||null,editor=old?.editor||p.userId;
 const add=(type:string)=>({type,date:now,text:note});
 const config=(await get("proc-config") as unknown as Config)||initial;
 if(op==="duplicate"){
 n={...n,id:key,ref:"COPY-"+key.slice(0,8),slug:n.slug.slice(0,95)+"-copy-"+key.slice(0,8),updates:[],decision:"",publish:"",open:"",close:"",docs:[],featured:false};stage="Draft";live=null;editor=p.userId
 }else if(op==="save"||op==="submit"){
 if(!["Draft","Published","Scheduled","Withdrawn"].includes(stage))return "Return this item to draft before editing.";
 const raw=Object.fromEntries(Object.keys(input.shape).map(k=>[k,value(f,k)]));
 const result=input.safeParse(raw);
 if(!result.success)return "Check "+result.error.issues[0].path.join(".")+" and use a lowercase hyphenated slug.";
 const codes=[...new Set(f.getAll("codes").map(String))];
 if(codes.length!==await tx.supplyCategory.count({where:{org:organizationId,active:true,code:{in:codes}}}))return "Choose active categories.";
 const year=value(f,"year");
 if(year&&!/^\d{4}$/.test(year))return "Invalid year";
 const v={...result.data,codes,year,department:value(f,"department").slice(0,120)};
 if(!config.categories.includes(v.category)&&(!old||v.category!==n.category))return "Select an enabled category.";
 if(/^demo/i.test(v.ref)||/^demo-/.test(v.slug))return "DEMO identifiers are reserved.";
 if(!await validBlocks(v.content,organizationId))return "Invalid content or media.";
 const publish=date(v.publish),open=date(v.open),close=date(v.close);
 if(old&&(old.locked||old.live||old.draft.updates.length||old.stage==="Withdrawn")&&(v.slug!==n.slug||v.ref!==n.ref||v.locale!==n.locale||close!==n.close||open!==n.open||publish!==n.publish))return "Published identifiers and dates are locked. Use Extend deadline.";
 if(v.method==="External portal"){
 const u=z.url({protocol:/^https$/}).safeParse(v.destination);
 if(!u.success||!v.destination.startsWith("https://")||new URL(v.destination).username||new URL(v.destination).password)return "Provide an approved HTTPS portal.";
 }else if(v.method==="Email"&&!z.email().safeParse(v.destination).success)return "Provide the verified submission email.";
 else if(v.method==="Physical delivery"&&!v.destination)return "Provide delivery details.";
 if(!["External portal","Physical delivery","Email"].includes(v.method))v.destination="";
 const sections=z.array(z.object({label:word,text:z.string().max(6000)})).max(24).parse(JSON.parse(value(f,"sections")));
 let docs=n.docs;
 if(access.includes("documents")){
 const selected=z.array(z.object({id:z.string().uuid(),name:word,group:word,version:word})).max(20).parse(JSON.parse(value(f,"docs")));
 if(new Set(selected.map(d=>d.id)).size!==selected.length)return "Choose each document once.";
 docs=[];
 for(const d of selected){
 const doc=await get("resource:"+d.id) as {visible:boolean;size:number}|undefined;
 if(!doc?.visible)return "Use released public resources only.";
 docs.push({...d,size:doc.size} as Attachment)
 }}
 n={...n,...v,id:key,publish,open,close,featured:f.has("featured"),sections,docs};
 if(op==="submit"){
 if(!n.summary||!n.content||!publish||!open||open<publish||(!close&&n.method!=="Information only")||(close&&close<=open))return "Complete the summary, body and dates in publication, opening and closing order.";

 if(n.method==="Download only"&&!docs.length)return "Attach a released document.";
 if(n.method!=="Information only"&&!n.instructions)return "Include submission instructions.";
 }
 stage=op==="submit"?"Pending review":"Draft";editor=p.userId;
 }else if(op==="review"||op==="approve"){
 if(op==="approve"&&n.category==="Procurement Award Notice"&&!access.includes("award"))return "Award permission is required.";
 if(stage!==(op==="review"?"Pending review":"Reviewed"))return "Incorrect review step.";
 if(editor===p.userId)return "A second authorized user must review and approve this notice.";
 stage=op==="review"?"Reviewed":"Approved";
 }else if(op==="return"){if(!["Approved","Reviewed","Pending review"].includes(stage))return "Not in review.";stage="Draft"}
 else if(op==="publish"){
 if(n.demo)return "Fictional training records cannot be published.";
 if(n.category==="Supplier Prequalification"&&(n.year==="2027"||n.codes?.some(c=>c.endsWith("/2027"))))return "2027 publication is locked pending organizational approval.";
 if(n.category==="Supplier Prequalification"&&(!n.codes?.length||!n.close||!n.docs.length||!n.instructions||!n.sections.some(x=>/eligib/i.test(x.label)&&x.text)))return "Provide categories, dates, instructions, documents and eligibility criteria.";
 if(stage!=="Approved")return "Approval is required.";
 if(n.category==="Procurement Award Notice")n={...n,decision:"Awarded"};
 if(live&&!note)return "Describe the public amendment.";
 if(n.docs.length&&!await Promise.all(n.docs.map(async d=>(await get("resource:"+d.id) as {visible:boolean}|undefined)?.visible)).then(a=>a.every(Boolean)))return "A document has been withdrawn.";
 if(live)n={...n,updates:[...n.updates,add("Amendment")]};
 live=n;stage=n.publish>now?"Scheduled":"Published";
 }else if(op==="withdraw"){
 if(!live||!note)return "Provide an internal withdrawal reason.";
 live=null;stage="Withdrawn";
 }else if(op==="restore"||op==="revision"){
 if(op==="restore"&&stage!=="Archived")return "Not archived.";
 if(op==="revision"){
 const version=Number(f.get("revision"));
 const prior=await get("proc-history:"+id+":"+version) as unknown as RecordState|undefined;
 if(!prior||!recordAllowed(access,prior))return "Choose a valid revision.";
 n={...prior.draft,docs:access.includes("documents")?prior.draft.docs:n.docs,slug:n.slug,ref:n.ref,locale:n.locale,close:n.close,open:n.open,publish:n.publish,updates:n.updates,decision:n.decision}
 }
 n={...n,decision:op==="restore"?"":n.decision};stage="Draft";editor=p.userId
 }else{
 if(!live||!note||!["Published","Scheduled"].includes(stage))return "A published notice and an explanation are required.";
 if(n.decision&&!(n.decision==="Under review"&&["award","cancel","clarify"].includes(op))&&op!=="archive")return "This notice is finalized.";
 if(op==="extend"){
 const next=date(value(f,"deadline"));
 if(!n.close||next<=n.close||next<=now)return "Choose a later future closing time.";
 n={...n,close:next};
 }
 if(["assess","award"].includes(op)&&(!n.close||n.close>now))return "The closing time has not passed.";
 const decision=({cancel:"Cancelled",award:"Awarded",archive:"Archived",assess:"Under review"} as Record<string,string>)[op];
 const type=({extend:"Extension",clarify:"Clarification",archive:"Archive",award:"Award",cancel:"Cancellation",assess:"Under review"} as Record<string,string>)[op];
 n={...n,decision:decision||n.decision,updates:[...n.updates,add(type)]};live=n;
 if(op==="archive")stage="Archived";
 }
 const all=await tx.cmsSetting.findMany({where:{organizationId,key:{startsWith:"proc-item:"}},select:{key:true,value:true}});
 if(all.some(r=>{const d=(r.value as unknown as RecordState).draft;return d.id!==key&&d.locale===n.locale&&(d.ref.toLowerCase()===n.ref.toLowerCase()||d.slug===n.slug)}))return "Reference or slug already in use for this language.";
 if(!noticeAllowed(access,n.category))return "Your role covers tenders and consultancies only.";
 const record={draft:n,live,editor,stage,locked:!!live||(!fresh&&!!old?.locked),version:fresh?1:(old?.version||0)+1};
 if(["extend","clarify"].includes(op)){
 const cases=await tx.supplyCase.findMany({where:{notice:key,supplier:{org:organizationId}}});
 for(const c of cases)await notify(tx,organizationId,c.supplierId,c.id+":amend:"+record.version,"Amendment",{title:n.title,reference:n.ref},c.id)
 }
 const data=JSON.parse(JSON.stringify(record));
 await tx.cmsSetting.upsert({where:keyOf(organizationId,"proc-item:"+key),create:{organizationId,key:"proc-item:"+key,value:data},update:{value:data}});
 await tx.cmsSetting.create({data:{organizationId,key:"proc-history:"+key+":"+record.version,value:{...data,action:op,by:p.userId,reason:note}}});
 await writeCmsAudit(tx,p,op,"procurement",key);
 target=key;return "";
 },{isolationLevel:"Serializable",timeout:15000});
 if(error)return error;
 }catch{return "Could not save. Check fields and dates, then reload if another editor changed the notice."}
 revalidatePath("/","layout");redirect(admin+"?id="+target+"&saved="+op);
}

export async function configure(f:FormData){
 const {p}=await requireProcurement("settings"),organizationId=p.organizationId;
 const user=value(f,"user"),role=value(f,"role");
 let key="proc-config",data;
 if(user){
 if(!p.permissions.has("cms:users"))redirect("/admin/unauthorized");
 if(!z.string().uuid().safeParse(user).success||role&&!Object.hasOwn(roles,role))return;
 if(!await prisma.user.findFirst({where:{id:user,deletedAt:null,isActive:true,roleAssignments:{some:{role:{organizationId}}}}}))return;
 key="proc-role:"+user;data=role;
 }else{
 const categories=[...new Set(value(f,"categories").split("\n").map(x=>x.trim()).filter(Boolean))];
 if(!categories.length||categories.length>40||categories.some(c=>c.length>80||!/[a-z0-9]/i.test(c)||Object.hasOwn(Object.prototype,c)))return;
 const templates=z.array(z.object({name:word,category:word,labels:z.array(word).max(24)})).max(50).safeParse(JSON.parse(value(f,"templates")||"[]"));
 if(!templates.success)return;
 data={categories,templates:templates.data}
 }
 await prisma.$transaction(async tx=>{
 await tx.cmsSetting.upsert({where:keyOf(organizationId,key),create:{organizationId,key,value:data},update:{value:data}});
 await writeCmsAudit(tx,p,user?"assigned":"configured","procurement",user||organizationId)
 });
 revalidatePath(admin);redirect(admin+"?view=settings&saved=settings")
}
