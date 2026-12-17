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
 function update(next:Layout){set(next);savePreference(key,JSON.stringify(next))}
 function move(i:number,j:number){const next=order.slice();next.splice(j,0,...next.splice(i,1));update({...layout,order:next})}
 function toggle(k:"closed"|"hidden",x:string){update({...layout,[k]:layout[k].includes(x)?layout[k].filter(a=>a!==x):[...layout[k],x]})}
 return <section className="studio"><details><summary>Customize dashboard</summary><div className="studio-row">{order.map(x=><label key={x}><input type="checkbox" checked={!layout.hidden.includes(x)} onChange={()=>toggle("hidden",x)}/> {x}</label>)}<button onClick={()=>update({order:[],closed:[],hidden:[]})}>Reset</button></div></details>
 <div className="studio-grid">{order.map((x,i)=>layout.hidden.includes(x)?null:<article className="studio-tile" key={x}>
 <div className="studio-row"><b>{x}</b><button aria-label={"Collapse "+x} aria-expanded={!layout.closed.includes(x)} onClick={()=>toggle("closed",x)}><ChevronDown size={14}/></button></div>
 {!layout.closed.includes(x)&&<strong>{values[x]}</strong>}
 <div className="studio-row"><button disabled={!i} aria-label={"Move up "+x} onClick={()=>move(i,i-1)}><ArrowUp size={14}/></button><button disabled={i===order.length-1} aria-label={"Move down "+x} onClick={()=>move(i,i+1)}><ArrowDown size={14}/></button><button aria-label={"Hide "+x} onClick={()=>toggle("hidden",x)}><EyeOff size={14}/></button></div></article>)}</div></section>
}
