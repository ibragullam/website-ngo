"use client";

import Image from "next/image";
import {useRef,useState} from "react";
import {ChevronLeft,ChevronRight,Expand,X} from "lucide-react";
import type {Locale} from "@/lib/locales";

const controls={
 en:["Previous photo","Next photo","Close","Open full image"],
 sw:["Picha iliyotangulia","Picha inayofuata","Funga","Fungua picha kamili"],
 fr:["Photo précédente","Photo suivante","Fermer","Ouvrir en grand"]
};

export function Gallery({photos,l,label}:{photos:{src:string;alt:string}[];l:Locale;label:string}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [current,set]=useState<number|null>(null);
 const [prev,next,close,full]=controls[l];
 const move=(n:number)=>set(i=>((i??0)+n+photos.length)%photos.length);
 const photo=current===null?null:photos[current];
 return <>
  <div className="journal-photos">
   {photos.map(({src,alt},k)=><a key={src} href={src} onClick={e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!dialog.current?.showModal)return;
    e.preventDefault();
    set(k);dialog.current.showModal();
   }}><Image src={src} alt={alt} lang="en" width={380} height={255} unoptimized/><span><Expand size={17} aria-hidden/></span></a>)}
  </div>
  <dialog ref={dialog} className="journal-zoom" aria-label={label} onClose={()=>set(null)}
    onKeyDown={e=>{if(e.key==="ArrowLeft")move(-1);if(e.key==="ArrowRight")move(1)}}
    onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <div>
    <button type="button" aria-label={close} onClick={()=>dialog.current?.close()}><X/></button>
    {photo&&<Image unoptimized loading="eager" src={photo.src} alt={photo.alt} width={1440} height={950}/>}
    <footer>
     {photos.length>1&&<button type="button" aria-label={prev} onClick={()=>move(-1)}><ChevronLeft/></button>}
     <span aria-live="polite">{label} · {(current??0)+1} / {photos.length}</span>
     {photos.length>1&&<button type="button" aria-label={next} onClick={()=>move(1)}><ChevronRight/></button>}
     {photo&&<a href={photo.src} aria-label={full}><Expand size={18}/></a>}
    </footer>
   </div>
  </dialog>
 </>;
}
