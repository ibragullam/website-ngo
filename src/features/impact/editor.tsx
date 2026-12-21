"use client";
import Link from "next/link";
import {useActionState,useState} from "react";
import {saveImpact} from "./actions";
import {metric,type Entry,type Layout,type Metric} from "./model";
import {Glance} from "./view";
import type {Locale} from "@/lib/locales";

function EditRow({entry,update}:{entry:Entry;update:(m:Metric)=>void}){
 const [message,action,busy]=useActionState(saveImpact,"");
 const m=entry.draft;
 return <details className="cms-panel">
 <summary style={{padding:18,cursor:"pointer"}}>{m.order}. {m.en} · {entry.status}{entry.status==="Draft"&&entry.live?" (previous version live)":""}</summary>
 <form className="ally-admin" action={action} onReset={e=>e.preventDefault()}>
 <input type="hidden" name="id" value={m.id}/>
 {m.id==="cost"&&<p>Confirm a currency code and whether the figure is a joining fee, actual cost, target or budget before publishing. Enter the independently reported amount.</p>}
 <div className="ally-fields">
 {(["en","sw","fr","enText","swText","frText","value","prefix","suffix","period","order","duration"] as const).map((k,i)=><label key={k}>
 {["Title (English)","Title (Kiswahili)","Title (French)","Description (English)","Description (Kiswahili)","Description (French)","Numerical value","Prefix","Suffix","Reporting period","Display order","Animation duration (1500–2000 ms)"][i]}
 <input name={k} type={i===6||i>=10?"number":"text"} step={k==="value"?"0.01":undefined} required={i<3||i===6||i>=10} value={m[k]} onChange={e=>update({...m,[k]:e.target.value})}/></label>)}
 {(["currency","basis","icon"] as const).map(k=><label key={k}>{k==="basis"?"Cost basis":k==="currency"?"Currency":"Icon"}
 <select name={k} value={m[k]} onChange={e=>update({...m,[k]:e.target.value})}>{metric.shape[k].options.map(x=><option key={x} value={x}>{x||"Unspecified"}</option>)}</select></label>)}
 </div>
 {(["home","animate"] as const).map(k=><label key={k}><input name={k} type="checkbox" checked={m[k]} onChange={e=>update({...m,[k]:e.target.checked})}/> {k==="home"?"Show on homepage":"Animate counter"}</label>)}
 <fieldset disabled={busy} className="ally-tools">{["Draft","Publish","Unpublish"].map(op=><button key={op} name="op" value={op}>{op==="Draft"?"Save draft":op}</button>)}</fieldset>
 <p role="status">{message}</p>
 </form></details>
}

export function ImpactEditor({records}:{records:Entry[]}){
 const [entries,set]=useState(records.map(r=>r.draft));
 const [l,language]=useState<Locale>("en");
 return <>
 <h2>Homepage preview including drafts</h2>
 <div className="ally-tools">{(["en","sw","fr"] as const).map(x=><button key={x} onClick={()=>language(x)}>{x.toUpperCase()}</button>)}</div>
 <Glance l={l} items={entries.filter(m=>m.home).flatMap(m=>{const result=metric.safeParse(m);return result.success?[result.data]:[]}).sort((a,b)=>a.order-b.order)}/>
 {records.map((r,i)=><EditRow key={r.draft.id} entry={{...r,draft:entries[i]}} update={v=>set(entries.map(m=>m.id===v.id?v:m))}/>)}
 </>;
}
export function ImpactLayout({layout,items,l}:{layout:Layout;items:Metric[];l:Locale}){
 const [message,action,busy]=useActionState(saveImpact,"");
 const [enabled,toggle]=useState(layout.enabled);
 return <details className="cms-panel"><summary>Impact Statistics</summary>
 <form action={action} className="ally-admin" onReset={e=>e.preventDefault()}>
 <input type="hidden" name="id" value="layout"/>
 <label><input type="checkbox" name="enabled" checked={enabled} onChange={e=>toggle(e.target.checked)}/> Show on homepage</label>
 <label>Position <select name="position" defaultValue={layout.position}>{["After hero","Before news","Before contact"].map(v=><option key={v}>{v}</option>)}</select></label>
 {enabled&&<Glance l={l} items={items.filter(m=>m.home)}/>}
 <div className="ally-tools"><Link href="/admin/content/impact-statistics">Edit indicators</Link><button disabled={busy} name="op" value="Publish">Publish layout</button></div>
 <p role="status">{message}</p></form></details>
}
