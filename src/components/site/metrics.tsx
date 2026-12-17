"use client";
import {useRef,useEffect} from "react";
import {Users,Store,Layers,MapPin,BookOpen,Network} from "lucide-react";
export function Metrics({rows,charts=false}:{rows:string[][];charts?:boolean}){
  const root=useRef<HTMLDListElement>(null);
  useEffect(()=>{
    if(!root.current||!window.IntersectionObserver||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    let frame=0;
    const numbers=[...root.current.querySelectorAll("dd span")].map(el=>({el,text:el.textContent||""}));
    const observer=new IntersectionObserver(([e])=>{
      if(!e.isIntersecting)return;
      observer.disconnect();
      const start=performance.now();
      function update(now:number){
        const t=Math.min(1,Math.max(0,(now-start)/1250));
        numbers.forEach(({el,text})=>{
          const n=Number(text.replace(/[,+]/g,""));
          if(Number.isFinite(n))el.textContent=t===1?text:Math.round(n*(1-(1-t)**3)).toLocaleString("en-US")+(text.includes("+")?"+":"");
        });
        if(t<1)frame=requestAnimationFrame(update);
      }
      frame=requestAnimationFrame(update);
    });
    observer.observe(root.current);
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();numbers.forEach(({el,text})=>{el.textContent=text})};
  },[]);
  return <dl className={"ed-metrics"+(charts?" chart":"")} ref={root}>{rows.map(([value,label],i)=>{
    const Icon=[Users,Store,Layers,MapPin,BookOpen,Network][i%6];
    return <div key={label}><dt><Icon size={22}/>{label}</dt><dd><span aria-hidden>{value}</span><b className="sr-only">{value}</b></dd></div>
  })}</dl>
}
