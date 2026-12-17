"use client";
import {useRef,useState} from "react";
import Link from "next/link";
import {ArrowRight,CalendarDays,Download,Files,MapPin,Search,SlidersHorizontal,Share2,LayoutGrid,Rows3} from "lucide-react";
import {accepting,publicStates,toLocal,when,type Notice} from "./model";
import type {Locale} from "@/lib/locales";
export type Card=Pick<Notice,"title"|"category"|"ref"|"location"|"summary"|"publish"|"close"|"featured"|"demo"> & {state:string;href:string;count:number;download?:string};
export function Badge({state}:{state:string}){return <span className="pc-badge" data-state={state}>{state}</span>}
export function Share(){
 const [message,set]=useState("");
 return <><button className="pc-btn" onClick={async()=>{try{await navigator.clipboard.writeText(location.href);set("Link copied")}catch{set(location.href)}}}><Share2 size={16}/> Copy link</button><small role="status">{message}</small></>
}
export function Board({cards,initial,lang,categories}:{cards:Card[];initial:string;lang:Locale;categories:string[]}){
 const [q,search]=useState(""),[cat,category]=useState(initial),[state,filter]=useState(initial?"All":"Current"),[sort,order]=useState("Deadline first"),[list,toggle]=useState(false),[page,go]=useState(0);
 const [dates,range]=useState(["","","",""]);
 const drawer=useRef<HTMLDialogElement>(null);
 const result=cards.filter(n=>(!cat||cat===n.category)&&(state==="All"||(state==="Current"?accepting(n.state)||["Upcoming","Published"].includes(n.state):n.state===state))&&[n.title,n.ref,n.summary,n.location,n.category].join(" ").toLowerCase().includes(q.trim().toLowerCase())&&dates.every((v,i)=>{
 if(!v)return true;const date=toLocal(i<2?n.publish:n.close).slice(0,10);return date&&(i%2?date<=v:date>=v)
 })).sort((a,b)=>sort==="Title"?a.title.localeCompare(b.title):sort==="Newest"?b.publish.localeCompare(a.publish):(a.close||"z").localeCompare(b.close||"z"));
 const pages=Math.ceil(result.length/6);
 const shown=result.slice(page*6,page*6+6);
 function reset(){search("");category("");filter("Current");range(["","","",""]);go(0)}
 const filters=<div className="pc-filters">
 <label>Category<select value={cat} onChange={e=>{category(e.target.value);go(0)}}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Status<select value={state} onChange={e=>{filter(e.target.value);go(0)}}>{["Current","All",...publicStates].map(s=><option key={s}>{s}</option>)}</select></label>
 {["Published from","Published to","Closing from","Closing to"].map((label,i)=><label key={label}>{label}<input type="date" value={dates[i]} onChange={e=>{range(dates.map((x,j)=>i===j?e.target.value:x));go(0)}}/></label>)}
 <button onClick={reset}>Reset filters</button></div>;
 return <>
 <section className="pc-tools" aria-label="Filter notices">
 <div className="pc-row"><label className="pc-search"><Search size={19}/><input type="search" aria-label="Search notices" placeholder="Search by title, reference or location" value={q} onChange={e=>{search(e.target.value);go(0)}}/></label>
 <button className="pc-mobile" onClick={()=>drawer.current?.showModal()}><SlidersHorizontal size={17}/> Filters</button>
 <select aria-label="Sort notices" value={sort} onChange={e=>{order(e.target.value);go(0)}}>{["Deadline first","Newest","Title"].map(s=><option key={s}>{s}</option>)}</select>
 <button aria-label={list?"Grid view":"List view"} onClick={()=>toggle(!list)}>{list?<LayoutGrid size={18}/>:<Rows3 size={18}/>}</button></div>
 <div className="pc-row pc-tabs">{["","Tender","Consultancy","RFP","RFQ","EOI"].filter(c=>!c||categories.includes(c)).map(c=><button key={c} aria-pressed={cat===c} onClick={()=>{category(c);go(0)}}>{c||"All categories"}</button>)}<button aria-pressed={state==="Archived"} onClick={()=>{reset();filter("Archived")}}>Archive</button></div>
 <details className="pc-desktop"><summary>More filters · {state}</summary>{filters}</details>
 <dialog ref={drawer} aria-label="Filters">{filters}<button className="pc-primary" onClick={()=>drawer.current?.close()}>Show {result.length} results</button></dialog></section>
 <div className="pc-row pc-between"><h2 aria-live="polite">{result.length} {result.length===1?"notice":"notices"}</h2><small>East Africa Time · UTC+3</small></div>
 {!result.length&&<section className="pc-box"><h3>{cards.length?"No matching notices":"No published notices yet"}</h3><p>{cards.length?"Change the filters or browse every status.":"New opportunities and supporting documents will appear here when published."}</p>{!!cards.length&&<button onClick={()=>{reset();filter("All")}}>Show all opportunities</button>}</section>}
 <div className={list?"pc-list":"pc-grid"}>{shown.map(n=><article className="pc-box pc-card" key={n.href}>
 <div className="pc-row pc-between"><b className="pc-kind"><Files size={17}/>{n.category}</b><Badge state={n.state}/></div>
 <small>{n.ref||"Previously published"} {n.featured?" · Featured":""}</small>
 <h3><Link href={n.href}>{n.title}</Link></h3><p>{n.summary}</p>
 <div className="pc-meta">{n.location&&<span><MapPin size={15}/>{n.location}</span>}<span>Published {when(n.publish,lang)}</span>
 {n.close&&<strong><CalendarDays size={16}/> Closes {when(n.close,lang)}</strong>}</div>
 <div className="pc-row pc-between">{n.download?<a href={n.download}><Download size={15}/> {n.count} {n.count===1?"document":"documents"}</a>:<small>Notice</small>}<Link className="pc-action" href={n.href}>View details <ArrowRight size={17}/></Link></div>
 </article>)}</div>
 {pages>1&&<nav aria-label="Notice pages" className="pc-row"><button disabled={!page} onClick={()=>go(page-1)}>Previous</button>{page+1} / {pages}<button disabled={page+1>=pages} onClick={()=>go(page+1)}>Next</button></nav>}
 </>
}
