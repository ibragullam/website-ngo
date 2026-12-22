"use client";
import {useEffect,useRef,useState,useSyncExternalStore} from "react";
import {usePathname} from "next/navigation";
import type {Locale} from "@/lib/locales";
import {deviceFor,publicPath,dayMs} from "./model";
import styles from "./choice.module.css";

const copy={
  en:["Help us improve this website","Allow us to count the pages you visit and your screen size using a random browser ID? Change your choice in the footer.","Allow","Decline","Analytics preferences"],
  sw:["Tusaidie kuboresha tovuti","Tunaweza kuhesabu kurasa unazotembelea na kurekodi ukubwa wa skrini kwa kutumia kitambulisho nasibu cha kivinjari? Badilisha chaguo chini ya ukurasa.","Ruhusu","Kataa","Mapendeleo ya uchanganuzi"],
  fr:["Aidez-nous à améliorer ce site","Acceptez-vous la mesure des pages consultées et de la taille d’écran avec un identifiant aléatoire du navigateur ? Vous pouvez changer ce choix en bas de page.","Accepter","Refuser","Préférences statistiques"],
};
const key="hih:analytics";
const event="hih-choice";
function subscribe(change:()=>void){
  window.addEventListener("storage",change);
  window.addEventListener(event,change);
  return ()=>{window.removeEventListener("storage",change);window.removeEventListener(event,change)};
}
function choice(){
  if(navigator.doNotTrack==="1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl))return "disabled";
  try{return localStorage.getItem(key) || "ask"}catch{return "disabled"}
}
function visitor(){
  const stored=localStorage.getItem(key+":browser");
  const [id,expires]=stored?.split("|")??[];
  if(id && Number(expires)>Date.now())return id;
  const next=crypto.randomUUID();
  localStorage.setItem(key+":browser",next+"|"+(Date.now()+30*dayMs));
  return next;
}

export function TrafficChoice({locale}:{locale:Locale}){
  const path=usePathname();
  const preference=useSyncExternalStore(subscribe,choice,()=>"disabled");
  const [open,setOpen]=useState(false);
  const [blocked,setBlocked]=useState(false);
  const last=useRef("");
  const [title,text,allow,decline,settings]=copy[locale];
  const eligible=publicPath(path);
  useEffect(()=>{
    if(preference!=="yes"||!eligible||blocked){last.current="";return}
    function record(){
      if(document.visibilityState!=="visible"||last.current===path||choice()!=="yes")return;
      try{
        const id=visitor();
        last.current=path;
        void fetch("/api/traffic",{
          method:"POST",headers:{"Content-Type":"application/json"},keepalive:true,
          credentials:"omit",referrerPolicy:"origin",
          body:JSON.stringify({id,path,device:deviceFor(window.innerWidth)}),
        }).catch(()=>{ /* Analytics must never interrupt navigation. */ });
      }catch{ /* Storage unavailable. */ }
    }
    record();
    document.addEventListener("visibilitychange",record);
    return ()=>document.removeEventListener("visibilitychange",record);
  },[path,preference,eligible,blocked]);

  function decide(enabled:boolean){
    try{
      localStorage.setItem(key,enabled?"yes":"no");
      if(!enabled)localStorage.removeItem(key+":browser");
      window.dispatchEvent(new Event(event));
    }catch{setBlocked(true)}
    setOpen(false);
  }
  if(blocked||!eligible||preference==="disabled")return null;
  return <>
    <button type="button" className={styles.preferences} onClick={()=>setOpen(true)}>{settings}</button>
    {(preference==="ask"||open)&&<aside aria-label={title} className={styles.notice}>
      <strong>{title}</strong><p>{text}</p>
      <div><button type="button" onClick={()=>decide(true)}>{allow}</button>
      <button type="button" onClick={()=>decide(false)}>{decline}</button></div>
    </aside>}
  </>;
}


