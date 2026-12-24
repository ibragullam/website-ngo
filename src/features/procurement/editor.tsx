"use client";
import {useActionState,useRef,useState} from "react";
import Link from "next/link";
import {Composer} from "@/components/cms/composer";
import {MarkdownContent} from "@/components/cms/markdown-content";
import {changeNotice,configure} from "./actions";
import {admin,methods,fields,common,toLocal,blank,type Notice,type Attachment,type RecordState,type Config} from "./model";

export function Editor({register,record,config,access,user,resources}:{register:string[];record?:RecordState;config:Config;access:string[];user:string;resources:Attachment[]}){
 const [error,action,pending]=useActionState(changeNotice,"");
 const [n,set]=useState<Notice>(()=>record?.draft||{...blank(),category:config.categories[0],sections:(fields[config.categories[0]]||common).map(label=>({label,text:""}))});
 const [width,resize]=useState(1280);
 const [preview,show]=useState(false);
 function patch(v:Partial<Notice>){set({...n,...v})}
 const cacheKey=["proc-form",user,n.id||"new",record?.version||0].join(":");
 const [tip,hint]=useState("");
 const [generation,refresh]=useState(0);
 const form=useRef<HTMLFormElement>(null);
 function backup(){
 if(!form.current)return;
 const data=new FormData(form.current);
 const values=Object.fromEntries(data.entries());
 try{sessionStorage.setItem(cacheKey,JSON.stringify({...values,codes:data.getAll("codes"),featured:data.has("featured"),docs:JSON.parse(String(values.docs)),sections:JSON.parse(String(values.sections))}));hint("Backed up in this tab")}catch{hint("Use Save draft for durable storage")}
 }
 function recover(){
 try{const s=sessionStorage.getItem(cacheKey);if(!s){hint("No backup for this version");return}
 const values=JSON.parse(s);set({...n,...values,publish:values.publish?new Date(values.publish+":00+03:00").toISOString():"",open:values.open?new Date(values.open+":00+03:00").toISOString():"",close:values.close?new Date(values.close+":00+03:00").toISOString():""});refresh(generation+1);hint("Recovered. Review before saving.")}catch{hint("Could not restore this draft")}
 }
 const template=(category:string,labels:string[])=>patch({category,sections:[...labels.map(label=>({label,text:n.sections.find(s=>s.label===label)?.text||""})),...n.sections.filter(s=>s.text&&!labels.includes(s.label))]});
 const input=(k:keyof Notice,label:string,required=false,type="text")=><label>{label}<input name={k} required={required} type={type} value={String(n[k])} onChange={e=>patch({[k]:e.target.value})}/></label>;
 const area=(k:keyof Notice,label:string)=><label>{label}<textarea rows={3} name={k} value={String(n[k])} onChange={e=>patch({[k]:e.target.value})}/></label>;
 const docs=(items:Attachment[])=>patch({docs:items});
 return <form key={generation} ref={form} onChange={()=>queueMicrotask(backup)} onBlur={e=>{if(e.target.tagName!=="BUTTON")backup()}} action={action} className="pc-columns">
 <section className="pc-box">
 <input type="hidden" name="id" value={n.id}/><input type="hidden" name="version" value={record?.version||0}/>
 {input("title","Opportunity title",true)}
 <div className="pc-fields">
 <label>Department<input name="department" defaultValue={n.department}/></label><label>Procurement year<input name="year" defaultValue={n.year}/></label><label>Procurement categories<select multiple name="codes" defaultValue={n.codes||[]}>{register.map(c=><option key={c}>{c}</option>)}</select></label><label>Opportunity type<select name="category" value={n.category} onChange={e=>template(e.target.value,fields[e.target.value]||common)}>{[...new Set([...config.categories,n.category])].map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Load template<select value="" onChange={e=>{const t=config.templates[Number(e.target.value)];template(t.category,t.labels)}}><option value="" disabled>Category default</option>{config.templates.map((t,i)=><option key={i} value={i}>{t.name}</option>)}</select></label>
 {input("ref","Reference number",true)}{input("slug","URL slug",true)}{input("location","Location")}
 <label>Language<select name="locale" value={n.locale} onChange={e=>patch({locale:e.target.value as Notice["locale"]})}>{["en","sw","fr"].map(l=><option key={l}>{l}</option>)}</select></label></div>
 {area("summary","Short description")}
 <h2>Overview</h2>
 <Composer identity={user+":procurement:"+(n.id||"new")} initial={n.content} media={[]}><textarea rows={6} aria-label="Overview" name="content" value={n.content} onChange={e=>patch({content:e.target.value})}/></Composer>
 <input type="hidden" name="sections" value={JSON.stringify(n.sections)}/>
 <details open><summary>Requirements · {n.category}</summary>
 {n.sections.map((s,i)=><label key={i}>{s.label}<textarea rows={3} value={s.text} onChange={e=>patch({sections:n.sections.map((v,j)=>i===j?{...v,text:e.target.value}:v)})}/></label>)}</details>
 <h2>Response instructions</h2><label>Submission method<select name="method" value={n.method} onChange={e=>patch({method:e.target.value as Notice["method"],destination:""})}>{methods.map(m=><option key={m}>{m}</option>)}</select></label>
 {["Email","External portal","Physical delivery"].includes(n.method)&&input("destination",n.method==="External portal"?"HTTPS address":n.method==="Email"?"Submission email":"Delivery address",true)}
 {area("instructions","Submission instructions")}{area("clarification","Clarification contact and instructions")}
 <details><summary>Supporting documents · {n.docs.length}</summary>
 <input type="hidden" name="docs" value={JSON.stringify(n.docs)}/>
 {access.includes("documents")?<><p>Attach approved public files only. Upload and release a new version before replacing an attachment.</p>
 <Link href="/admin/cms/media" target="_blank">Open document library ↗</Link>
 <label>Attach document<select value="" onChange={e=>{const r=resources.find(x=>x.id===e.target.value);if(r)docs([...n.docs,r])}}><option value="" disabled>Select a released file</option>{resources.filter(x=>!n.docs.some(d=>d.id===x.id)).map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
 {n.docs.map((d,i)=><div className="pc-box" key={d.id}>{(["name","group","version"] as const).map(k=><label key={k}>{k}<input value={d[k]} onChange={e=>docs(n.docs.map((r,j)=>i===j?{...r,[k]:e.target.value}:r))}/></label>)}<button type="button" disabled={!i} onClick={()=>{const next=n.docs.slice();next.splice(i-1,0,...next.splice(i,1));docs(next)}}>Move up</button><button type="button" onClick={()=>docs(n.docs.filter(x=>x.id!==d.id))}>Remove</button></div>)}</>:n.docs.map(d=><p key={d.id}>{d.name}</p>)}</details>
 <details><summary>Search engine metadata</summary>{input("seoTitle","SEO title")}{area("seoDescription","SEO description")}</details>
 </section>
 <aside className="pc-box"><h2>Publication</h2><div className="pc-row"><button type="button" onClick={recover}>Recover form</button><button type="button" onClick={()=>{sessionStorage.removeItem(cacheKey);hint("Form backup cleared")}}>Clear form backup</button></div><small>{tip}</small><small>Africa/Dar_es_Salaam · UTC+3</small>
 {(["publish","open","close"] as const).map((k,i)=><label key={k}>{["Publication","Opening","Closing deadline"][i]}<input name={k} type="datetime-local" readOnly={!!record?.locked||!!record?.live||record?.stage==="Withdrawn"} defaultValue={toLocal(n[k])}/></label>)}
 <label><span><input type="checkbox" name="featured" checked={n.featured} onChange={()=>patch({featured:!n.featured})}/> Feature this notice</span></label>
 <button type="button" onClick={e=>{const body=new FormData(e.currentTarget.form!);patch({content:String(body.get("content"))});show(!preview)}}>{preview?"Close preview":"Preview draft"}</button>
 <button disabled={pending} value="save" name="op">Save draft</button><button className="pc-primary" disabled={pending} name="op" value="submit">Submit for review</button>
 {error&&<p role="alert">{error}</p>}
 {preview&&<section style={{position:"fixed",inset:"5%",zIndex:99,background:"var(--paper)",padding:"1rem",overflow:"auto"}}><div className="pc-row">{[320,768,1280].map(w=><button type="button" key={w} aria-pressed={width===w} onClick={()=>resize(w)}>{w}px</button>)}<button type="button" onClick={()=>show(false)}>Close</button></div><article style={{maxWidth:width,margin:"auto"}}><h3>{n.title}</h3><p>{n.summary}</p><MarkdownContent content={n.content}/>{n.sections.map((s,i)=>s.text?<div key={i}><b>{s.label}</b><MarkdownContent content={s.text}/></div>:null)}</article></section>}
 </aside></form>
}

export function Controls({r,access,user,history}:{r:RecordState;access:string[];user:string;history:number[]}){
 const [error,action,busy]=useActionState(changeNotice,"");
 const can=(k:string)=>access.includes(k);
 const button=(k:string,op:string,label:string)=>can(k)&&<button disabled={busy} name="op" value={op}>{label}</button>;
 return <form action={action} className="pc-box">
 <input type="hidden" name="id" value={r.draft.id}/><input type="hidden" name="version" value={r.version}/>
 <div className="pc-row"><strong>{r.stage} · v{r.version}</strong>
 {button("create","duplicate","Duplicate")}
 {r.stage==="Pending review"&&user!==r.editor&&button("review","review","Complete review")}
 {r.stage==="Reviewed"&&user!==r.editor&&button("approve","approve","Approve")}
 {["Pending review","Reviewed","Approved"].includes(r.stage)&&button("review","return","Return to draft")}
 {r.stage==="Approved"&&button("publish","publish",r.draft.publish>new Date().toISOString()?"Schedule":"Publish")}
 {r.stage==="Archived"&&button("edit","restore","Restore draft")}
 </div>
 {r.live&&<><label>Explanation for public updates or internal withdrawal<textarea name="note" maxLength={3000}/></label>
 <div className="pc-row">{button("publish","withdraw","Unpublish")}
 {["Published","Scheduled"].includes(r.stage)&&<>
 {button("publish","clarify","Publish clarification")}{button("publish","cancel","Cancel notice")}{button("review","assess","Under review")}{button("award","award","Publish award")}{button("publish","archive","Archive")}
 {can("extend")&&<><label>New deadline (EAT)<input type="datetime-local" name="deadline"/></label>{button("extend","extend","Extend deadline")}</>}
 </>}</div></>}
 {history.length>1&&can("edit")&&<div className="pc-row"><select name="revision" aria-label="Prior version">{history.slice(1).map(v=><option key={v} value={v}>Version {v}</option>)}</select>{button("edit","revision","Restore content as draft")}</div>}
 {error&&<p role="alert">{error}</p>}</form>
}
export function Settings({config}:{config:Config}){
 const [templates,set]=useState(config.templates);
 const [categories,change]=useState(config.categories.join("\n"));
 const [category,choose]=useState(config.categories[0]);
 return <form action={configure} className="pc-box"><h2>Categories & templates</h2>
 <label>Enabled categories · one per line<textarea name="categories" rows={9} value={categories} onChange={e=>change(e.target.value)}/></label>
 <label>Template type<select value={category} onChange={e=>choose(e.target.value)}>{config.categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <button type="button" onClick={()=>set([...templates,{name:category+" template",category,labels:fields[category]||common}])}>Create template</button>
 {templates.map((t,i)=><details key={i}><summary>{t.name} · {t.category}</summary><label>Name<input required value={t.name} onChange={e=>set(templates.map((x,j)=>i===j?{...x,name:e.target.value}:x))}/></label>
 <label>Section labels<textarea rows={7} value={t.labels.join("\n")} onChange={e=>set(templates.map((x,j)=>i===j?{...x,labels:e.target.value.split("\n")}:x))}/></label>
 <button type="button" onClick={()=>set([...templates,{...t,name:t.name+" copy"}])}>Duplicate template</button><button type="button" onClick={()=>set(templates.filter((_,j)=>i!==j))}>Remove</button></details>)}
 <input type="hidden" name="templates" value={JSON.stringify(templates)}/><button className="pc-primary">Save categories & templates</button><Link href={admin}>Dashboard</Link></form>
}
