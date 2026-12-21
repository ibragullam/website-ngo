"use client";
import {useEffect,useRef,type ReactNode} from "react";

export function Reveal({children}:{children:ReactNode}){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!root.current||!("IntersectionObserver" in window))return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  if(reduced.matches)return;
  const animations:Animation[]=[];
  const observer=new IntersectionObserver(entries=>{
   entries.filter(e=>e.isIntersecting).forEach(({target},i)=>{
    observer.unobserve(target);
    if(!reduced.matches&&!target.matches(":focus-within"))animations.push(target.animate(
     [{opacity:0,transform:"translateY(18px)"},{opacity:1,transform:"translateY(0)"}],
     {duration:480,delay:i*95,easing:"ease-out",fill:"backwards"}
    ));
   });
  });
  Array.from(root.current.children).forEach(el=>observer.observe(el));
  const stop=()=>{observer.disconnect();animations.forEach(a=>a.cancel())};
  reduced.addEventListener("change",stop);
  return ()=>{stop();reduced.removeEventListener("change",stop)};
 },[]);
 return <div className="lesson-grid" ref={root}>{children}</div>
}
