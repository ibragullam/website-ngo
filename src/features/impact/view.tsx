"use client";
import {useEffect,useRef} from "react";
import {UsersRound,FolderKanban,ChartNoAxesCombined,Wallet,MapPinned,Target,TrendingUp,HeartHandshake,ArrowRight} from "lucide-react";
import type {Locale} from "@/lib/locales";
import {copy,bases,type Metric} from "./model";
const symbols={Users:UsersRound,Projects:FolderKanban,Value:ChartNoAxesCombined,Wallet,Map:MapPinned,Target,Growth:TrendingUp,Heart:HeartHandshake};
const number=new Intl.NumberFormat("en-US",{maximumFractionDigits:2});
function formatted(m:Metric,n:number){
 const unit=m.currency==="USD"?"$":m.currency==="GBP"?"£":m.currency==="EUR"?"€":m.currency;
 return m.prefix+unit+(unit.length>1?" ":"")+number.format(n)+m.suffix;
}
function Tile({m,l,index,page}:{m:Metric;l:Locale;index:number;page:boolean}){
 const card=useRef<HTMLLIElement>(null),digits=useRef<HTMLSpanElement>(null);
 const Icon=symbols[m.icon],final=formatted(m,m.value);
 useEffect(()=>{
  const el=card.current!,text=digits.current!;
  text.textContent=final;
  if(!m.animate||!("IntersectionObserver" in window))return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  if(reduced.matches)return;
  let frame=0;
  const observer=new IntersectionObserver(([entry])=>{
   if(!entry.isIntersecting||reduced.matches)return;
   observer.disconnect();
   const delay=index*75;
   el.animate([{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"translateY(0)"}],{duration:460,delay,fill:"backwards",easing:"ease-out"});
   const start=performance.now()+delay;
   function tick(now:number){
    const progress=Math.min(1,Math.max(0,(now-start)/m.duration));
    const value=m.value*(1-(1-progress)**3);
    text.textContent=progress===1?final:formatted(m,Number.isInteger(m.value)?Math.floor(value):value);
    if(progress<1)frame=requestAnimationFrame(tick);
   }
   frame=requestAnimationFrame(tick);
  },{threshold:.12});
  const stop=()=>{observer.disconnect();cancelAnimationFrame(frame);el.getAnimations().forEach(a=>a.cancel());text.textContent=final};
  reduced.addEventListener("change",stop);
  observer.observe(el);
  return ()=>{stop();reduced.removeEventListener("change",stop)};
 },[m,final,index]);
 const basis=!page&&m.basis==="Joining fee"?"":m.basis;
 const detail=m[l+"Text" as "enText"|"swText"|"frText"];
 return <li ref={card} data-stat={m.id}>
  <div className="glance-panel">
   <span className="glance-symbol"><Icon size={26} strokeWidth={1.8} aria-hidden/></span>
   <strong><span className="sr-only">{final}</span><span ref={digits} aria-hidden>{final}</span></strong>
   <span className="glance-label">{m[l]}</span>
   {(basis||m.period)&&<small>{[basis&&copy[l][bases.indexOf(basis)+2],m.period].filter(Boolean).join(" · ")}</small>}
   {detail&&<p>{detail}</p>}
  </div>
 </li>;
}
export function Glance({items,l,page=false}:{items:Metric[];l:Locale;page?:boolean}){
 if(!items.length)return null;
 const [heading,tag,link]=copy[l];
 return <section className="glance" lang={l} aria-label={heading}>
  <div className="site-container">
   <h2>{heading}</h2><p>{tag}</p>
   <ul style={{"--count":items.length} as React.CSSProperties}>{items.map((m,i)=><Tile page={page} key={m.id} m={m} index={i} l={l}/>)}</ul>
   {!page&&<a href={"/"+l+"/impact"}>{link}<ArrowRight size={19} aria-hidden/></a>}
  </div>
 </section>;
}
