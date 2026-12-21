"use client";
import Image from "next/image";
import {useEffect,useRef,useState,type CSSProperties} from "react";
import {ArrowRight,ArrowUpRight,Pause,Play} from "lucide-react";
import type {Locale} from "@/lib/locales";
import {categoryLabel,copy,type Options,type Partner} from "./model";

function Logo({p}:{p:Partner}){
 return <div className="ally-logo"><Image src={p.logo} alt={p.alt} fill sizes="(max-width: 600px) 180px, 260px" style={{objectFit:"contain"}}/></div>
}
export function PartnerCard({p,l}:{p:Partner;l:Locale}){
 const t=copy[l];
 return <article className="ally-card"><Logo p={p}/><div>
   <span>{categoryLabel(p.category,l)}</span><h3>{p.name}</h3>
   {p.relationship&&<small>{t[p.relationship]}</small>}
   {(p.start||p.end)&&<p>{[p.start,p.end].filter(Boolean).join(" – ")}</p>}
   {p.short&&<p>{p.short}</p>}
   {p.detail&&<details><summary>{t.more}</summary><p>{p.detail}</p></details>}
   {p.website&&<a href={p.website} target="_blank" rel="noopener noreferrer" aria-label={t.web+" · "+p.name}>{t.web}<ArrowUpRight size={16}/></a>}
 </div></article>
}
export function Directory({items,l}:{items:Partner[];l:Locale}){
 const [filter,set]=useState("");
 const visible=items.filter(p=>!filter||p.category===filter);
 return <section className="site-container ally-directory" aria-label={copy[l].tag}>
   <div className="ally-tabs">{["",...new Set(items.map(p=>p.category))].map(k=>
    <button type="button" key={k} aria-pressed={filter===k} onClick={()=>set(k)}>{k?categoryLabel(k,l):copy[l].all}</button>)}</div>
   <div className="ally-cards" aria-live="polite">{visible.map(p=><PartnerCard key={p.id} p={p} l={l}/>)}</div>
 </section>
}
function Track({items,o,l}:{items:Partner[];o:Options;l:Locale}){
 const ref=useRef<HTMLDivElement>(null);
 const [motion,enable]=useState(false);
 const [paused,pause]=useState(false);
 const run=o.layout==="Carousel"&&o.animate&&items.length>1;
 useEffect(()=>{
   if(!run)return;
   const root=ref.current!;
   const reduced=matchMedia("(prefers-reduced-motion: reduce)");
   const change=()=>enable(!reduced.matches);
   change();reduced.addEventListener("change",change);
   const resize=new ResizeObserver(([entry])=>{
     const w=entry.contentRect.width;
     const size=w>=1100?230:w>=680?204:178;
     root.style.setProperty("--ally-width",size+"px");
     root.style.setProperty("--ally-duration",((size+o.gap)*Math.max(items.length,Math.ceil(6/items.length)*items.length)/o.speed)+"s");
   });
   resize.observe(root);
   return ()=>{resize.disconnect();reduced.removeEventListener("change",change)};
 },[run,items.length,o.gap,o.speed]);
 const active=motion&&run;
 const repeated=active?Array.from({length:Math.ceil(6/items.length)},()=>items).flat():items;
 return <div className="ally-reel" ref={ref} style={{"--ally-gap":o.gap+"px"} as CSSProperties}>
  <div className={active?"ally-window":"ally-static"} onTouchStart={()=>pause(true)}>
   <div className="ally-belt" data-flow={o.direction} data-paused={paused}>
    {(active?[0,1]:[0]).map(i=><div key={i} className="ally-group" aria-hidden={i===1||undefined}>
      {repeated.map((p,j)=><div className="ally-tile" key={j} aria-hidden={j>=items.length||undefined}><Logo p={p}/></div>)}
    </div>)}
   </div>
  </div>
  {active&&<button className="ally-pause" type="button" onClick={()=>pause(!paused)}>
     {paused?<Play size={16}/>:<Pause size={16}/>} {paused?copy[l].play:copy[l].pause}
  </button>}
 </div>
}
export function Showcase({items,o,l}:{items:Partner[];o:Options;l:Locale}){
 const shown=items.filter(p=>o.selected.length?o.selected.includes(p.id):p.featured);
 if(!o.enabled||!shown.length)return null;
 return <section className="ally-show" data-style={o.tone} data-layout={o.layout} aria-label={o.tag}>
  <div className="site-container">
   <div className="ally-heading"><p>{o.tag}</p><h2>{o.heading}</h2><div>{o.intro}</div></div>
   {o.layout==="Cards"?<div className="ally-cards">{shown.map(p=><PartnerCard key={p.id} p={p} l={l}/>)}</div>:<Track items={shown} o={o} l={l}/>}
   <a className="ally-link" href={o.href} {...(o.href.startsWith("https:")?{target:"_blank",rel:"noopener noreferrer"}:{})}>{o.cta}<ArrowRight size={19}/></a>
  </div>
 </section>
}
