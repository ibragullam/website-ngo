"use client";
import {useActionState,useState} from "react";
import {type Design,defaults,tokens} from "@/features/cms/design";
import {saveDesign} from "@/features/cms/design-action";
import {Composer} from "./composer";
import {headerMenus} from "@/lib/navigation";
import type {Locale} from "@/lib/locales";
import Link from "next/link";
export function Designer({news,lang,owner,initial,media,pages}:{news:{title:string;path:string}[];lang:Locale;owner:string;initial:Design;media:{url:string;originalName:string}[];pages:{title:string;path:string}[]}){
 const [d,set]=useState({...initial,links:[...initial.links.filter(l=>l.group!=="opportunities"),...defaults(lang).links.filter(l=>l.group==="opportunities")]}),[msg,submit,busy]=useActionState(saveDesign,"");
 function patch(v:Partial<Design>){set({...d,...v})}
 function link(i:number,v:Partial<Design["links"][number]>){patch({links:d.links.map((l,j)=>i===j?{...l,...v}:l)})}
 return <form className="studio cms-panel" action={submit} style={tokens(d)}>
 <input type="hidden" name="design" value={JSON.stringify({...d,content:""})}/><input type="hidden" name="lang" value={lang}/>
 <div className="studio-row">{["en","sw","fr"].map(l=><Link key={l} href={"?lang="+l} style={{fontWeight:lang===l?800:400}}>{l.toUpperCase()}</Link>)}<Link href="/admin/cms/settings">Logo, contacts & social links ↗</Link></div>
 <details open><summary>Homepage</summary><label><span><input type="checkbox" checked={d.custom} onChange={()=>patch({custom:!d.custom})}/> Use custom sections instead of the standard homepage</span></label>
 <Composer choices={[...pages,...news]} home identity={owner+":home:"+lang} media={media} initial={d.content}/></details>
 <details><summary>Navigation & footer columns</summary>
 <p>Choose published pages or verified public HTTPS destinations. The logo, Opportunities, Contact and Donate remain fixed.</p>
 <datalist id="pages">{[...pages,...defaults(lang).links.map(l=>({title:l.label,path:l.path}))].map((p,i)=><option key={i} value={p.path}>{p.title}</option>)}</datalist>
 {d.links.map((l,i)=>l.group==="opportunities"?null:<div className="studio-row" key={i}>
 <select aria-label="Parent menu" value={l.group} onChange={e=>link(i,{group:e.target.value})}>{headerMenus.filter(g=>g.id!=="opportunities").map(g=><option key={g.id} value={g.id}>{g.label[lang]}</option>)}</select>
 <input aria-label="Label" value={l.label} onChange={e=>link(i,{label:e.target.value})}/><input aria-label="Destination" list="pages" value={l.path} onChange={e=>link(i,{path:e.target.value})}/>
 <label><input type="checkbox" checked={l.enabled} onChange={()=>link(i,{enabled:!l.enabled})}/> Show</label>
 {[-1,1].map(n=><button key={n} type="button" disabled={!d.links[i+n]} onClick={()=>{const a=d.links.slice();a.splice(i+n,0,...a.splice(i,1));patch({links:a})}}>{n<0?"Up":"Down"}</button>)}
 <button type="button" onClick={()=>patch({links:d.links.filter((_,j)=>i!==j)})}>Remove</button></div>)}
 <button type="button" onClick={()=>patch({links:[...d.links,{group:"about",path:"",label:"",enabled:true}]})}>Add link</button>
 <button type="button" onClick={()=>patch({links:defaults(lang).links})}>Default menus</button></details>
 <details><summary>Appearance, header & footer</summary><label>Favicon<select value={d.icon} onChange={e=>patch({icon:e.target.value})}><option value="">Default icon</option>{media.map(m=><option key={m.url} value={m.url}>{m.originalName}</option>)}</select></label><div className="studio-grid">{Object.entries({cards:["Outline","Soft","Flat"],primary:["#005981","#126242","#553584","#8c3923"],accent:["#bbed66","#ffdc73","#a8ddff"],font:["inherit","Georgia, serif","system-ui"],body:["inherit","Georgia, serif","system-ui"],radius:["4px","14px","32px"],palette:["Default","Sand","Mist"]}).map(([k,choices])=><label key={k}>{k==="font"?"Headings":k}<select value={String(d[k as keyof Design])} onChange={e=>patch({[k]:e.target.value})}>{choices.map(s=><option key={s}>{s}</option>)}</select></label>)}</div>
 <div className="studio-row">{(["utility","language","toggle"] as const).map((k,i)=><label key={k}><input type="checkbox" checked={d[k]} onChange={()=>patch({[k]:!d[k]})}/> {["Utility bar","Language selector","Theme selector"][i]}</label>)}</div>
 {(["description","copyright"] as const).map(k=><label key={k}>Footer {k}<input value={d[k]} onChange={e=>patch({[k]:e.target.value})}/></label>)}</details>
 <section className="studio-tile studio-theme" data-palette={d.palette} data-cards={d.cards}><h2>Navigation preview</h2><div className="studio-grid">{headerMenus.map(g=><div key={g.id}><b>{g.label[lang]}</b>{d.links.filter(l=>l.enabled&&l.group===g.id).map((l,i)=><p key={i}>{l.label}</p>)}</div>)}</div><span className="studio-cta">Donate</span><p>{d.description}</p><small>{d.copyright}</small></section>
 <div className="studio-row"><button disabled={busy} name="intent" value="draft">Save private draft</button><button disabled={busy} name="intent" value="publish">Publish website settings</button><span role="status">{msg}</span></div></form>
}
