"use client";
import {readPreference,savePreference,widgetLayout} from "@/lib/dashboard-preferences";
import {useState,useSyncExternalStore} from "react";
import {ArrowUp,ArrowDown,EyeOff,ChevronDown} from "lucide-react";
type Layout={order:string[];hidden:string[];closed:string[]};
const subscribe=()=>()=>{};
export function Widgets({identity,values}:{identity:string;values:Record<string,string|number>}){
 const key="dashboard:"+identity;
 const saved=useSyncExternalStore(subscribe,()=>readPreference(key),()=>null);
 const [state,set]=useState<Layout>();
 const layout:Layout=state??widgetLayout(saved);
 const order=[...new Set([...layout.order,...Object.keys(values)])].filter(x=>Object.hasOwn(values,x));
 const visible = order.filter(x=>!layout.hidden.includes(x));
 function update(next:Layout){set(next);savePreference(key,JSON.stringify(next))}
 function move(i:number,j:number){
   const next=order.slice();
   const a=order.indexOf(visible[i]),b=order.indexOf(visible[j]);
   if(a<0||b<0)return;
   [next[a],next[b]]=[next[b],next[a]];
   update({...layout,order:next});
 }
 function toggle(k:"closed"|"hidden",x:string){update({...layout,[k]:layout[k].includes(x)?layout[k].filter(a=>a!==x):[...layout[k],x]})}
 return <section className="studio"><details><summary>Customize dashboard</summary><div className="studio-row">{order.map(x=><label key={x}><input type="checkbox" checked={!layout.hidden.includes(x)} onChange={()=>toggle("hidden",x)}/> {x}</label>)}<button onClick={()=>update({order:[],closed:[],hidden:[]})}>Reset</button></div></details>
 {!visible.length && <p>All dashboard cards are hidden. Open Customize dashboard to restore them.</p>}
 <div className="studio-grid">{visible.map((x,i)=><article className="studio-tile" key={x}>
 <div className="studio-row"><b>{x}</b><button aria-label={(layout.closed.includes(x)?"Expand ":"Collapse ")+x} aria-expanded={!layout.closed.includes(x)} onClick={()=>toggle("closed",x)}><ChevronDown size={14}/></button></div>
 {!layout.closed.includes(x)&&<strong>{values[x]}</strong>}
 <div className="studio-row"><button disabled={!i} aria-label={"Move up "+x} onClick={()=>move(i,i-1)}><ArrowUp size={14}/></button><button disabled={i===visible.length-1} aria-label={"Move down "+x} onClick={()=>move(i,i+1)}><ArrowDown size={14}/></button><button aria-label={"Hide "+x} onClick={()=>toggle("hidden",x)}><EyeOff size={14}/></button></div></article>)}</div></section>
}
