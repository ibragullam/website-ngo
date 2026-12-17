"use client";
import {useState,useRef} from "react";
import {block,kinds,parse,serialize,type Block} from "@/features/cms/blocks";
import {Blocks} from "./blocks";

export function Composer({choices=[],initial="",media,home=false,identity,children}:{choices?:{title:string;path:string}[];initial?:string;media:{url:string;originalName:string}[];home?:boolean;identity:string;children?:React.ReactNode}){
 const [list,set]=useState<Block[]>(()=>parse(initial)??(home?["Hero","Statistic","Introduction","Programs","Projects","Locations","Stories","News","Opportunities","Resources","Partners","Call to action"].map(k=>({...block(k as Block["kind"]),hidden:k!=="Hero"})):[]));
 const [active,enable]=useState(home||!!parse(initial)),[width,size]=useState("100%"),[preview,show]=useState(false);
 const drag=useRef(-1),root=useRef<HTMLDivElement>(null),undo=useRef<Block[][]>([]),redo=useRef<Block[][]>([]);
 const key="studio:"+identity;
 const [note,message]=useState("");
 function save(next:Block[]){set(next);try{sessionStorage.setItem(key,serialize(next));message("Backup saved in this tab")}catch{message("Tab backup unavailable")}}
 function change(next:Block[]){undo.current=[...undo.current.slice(-39),list];redo.current=[];save(next)}
 function move(from:number,to:number){if(from<0||to<0||to>=list.length)return;const next=list.slice();next.splice(to,0,...next.splice(from,1));change(next)}
 return <div ref={root} className="studio">
 <div className="studio-row">
 {!active&&<button type="button" onClick={()=>{change([block("Rich text",root.current?.querySelector("textarea")?.value??initial)]);enable(true)}}>Open block editor</button>}
 <button type="button" onClick={()=>{const saved=parse(sessionStorage.getItem(key)||"");if(saved){enable(true);change(saved)}else message("No block backup in this tab")}}>Recover blocks</button>
 <button type="button" onClick={()=>{sessionStorage.removeItem(key);message("Backup cleared")}}>Clear backup</button>
 <small>{note}</small></div>
 {!active?children:<>
 <input type="hidden" name="content" value={serialize(list)}/>
 <div className="studio-row"><select aria-label="Insert block" value="" onChange={e=>change([...list,block(e.target.value as Block["kind"])])}><option disabled value="">+ Add block</option>{kinds.map(k=><option key={k}>{k}</option>)}</select>
 <button type="button" onClick={()=>{const prev=undo.current.pop();if(prev){redo.current.push(list);save(prev)}}}>Undo</button>
 <button type="button" onClick={()=>{const next=redo.current.pop();if(next){undo.current.push(list);save(next)}}}>Redo</button>
 <button type="button" onClick={()=>show(!preview)}>{preview?"Edit blocks":"Preview"}</button>
 {preview&&<select aria-label="Preview width" value={width} onChange={e=>size(e.target.value)}><option value="100%">Desktop</option><option value="768px">Tablet</option><option value="390px">Mobile</option></select>}</div>
 {preview?<div className="preview-canvas" style={{width:"100%",maxWidth:width,margin:"auto"}}><Blocks items={list}/></div>:list.map((b,i)=>{
 const patch=(v:Partial<Block>)=>change(list.map((x,n)=>i===n?{...x,...v}:x));
 return <details key={i} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();move(drag.current,i);drag.current=-1}}>
 <summary draggable onDragStart={()=>drag.current=i} onDragEnd={()=>drag.current=-1}>⠿ {i+1} · {b.kind} {b.hidden?"(hidden)":""} {b.title}</summary>
 <div className="studio-row">{["Move up","Move down","Duplicate","Remove"].map((s,j)=><button key={s} type="button" onClick={()=>j<2?move(i,i+(j?1:-1)):change(j===2?[...list.slice(0,i),b,...list.slice(i)]:list.filter((_,n)=>n!==i))}>{s}</button>)}
 <label><input type="checkbox" checked={!b.hidden} onChange={()=>patch({hidden:!b.hidden})}/> Enabled</label>
 <label><input type="checkbox" checked={b.motion} onChange={()=>patch({motion:!b.motion})}/> Animate</label></div>
 <div className="studio-grid">{(["title","subtitle","label","url"] as const).map(k=><label key={k}>{k==="url"?"Destination or embed URL":k==="label"?"Button label":k}<input value={b[k]} onChange={e=>patch({[k]:e.target.value})}/></label>)}
 <label>Layout<select value={b.layout} onChange={e=>patch({layout:e.target.value as Block["layout"]})}>{["Standard","Wide","Split"].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Background<select value={b.tone} onChange={e=>patch({tone:e.target.value as Block["tone"]})}>{["Plain","Tint","Dark"].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Items or space units<input type="number" min="1" max="24" value={b.limit} onChange={e=>patch({limit:Number(e.target.value)})}/></label>
 <label>Images<select multiple value={b.images} onChange={e=>patch({images:Array.from(e.target.selectedOptions,o=>o.value)})}>{media.map(m=><option key={m.url} value={m.url}>{m.originalName}</option>)}</select></label></div>
 {choices.length>0&&["Programs","Projects","News","Stories","Opportunities","Resources","Locations","Partners"].includes(b.kind)&&<label>Feature published content<select value="" onChange={e=>{const choice=choices.find(x=>x.path===e.target.value);if(choice)patch({text:[b.text,"["+choice.title.replace(/[\[\]]/g,"")+"]("+choice.path+")"].filter(Boolean).join("\n")})}}><option disabled value="">Choose an item…</option>{choices.map(c=><option key={c.path} value={c.path}>{c.title}</option>)}</select></label>}
 {b.kind==="Chart"&&<small>One verified data point per line. Enter a period or region, then | and a non-negative number. Include a source in the subtitle.</small>}
 {b.kind==="Social image"&&<small>The first selected image overrides the featured image in social sharing metadata only.</small>}
 <label>Description · Markdown, one collection item per line, | between cells{b.title==="Event date"?<input type="date" value={b.text} onChange={e=>patch({text:e.target.value})}/>:<textarea rows={5} value={b.text} onChange={e=>patch({text:e.target.value})}/>}</label>
 </details>})}</>}
 </div>
}
