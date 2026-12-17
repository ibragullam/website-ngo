"use client";
import {useState} from "react";
import type {Locale} from "@/lib/locales";

export function ContactDraft({locale,email,demo}:{locale:Locale;email?:string;demo:boolean}){
  const [draft,setDraft]=useState("");
  const [subject,body,action,note,open]={
    en:["Subject","Message","Review draft","Local draft only. Nothing has been sent or saved.","Open email app"],
    sw:["Mada","Ujumbe","Kagua rasimu","Rasimu ya hapa tu. Hakuna kilichotumwa au kuhifadhiwa.","Fungua barua pepe"],
    fr:["Objet","Message","Relire le brouillon","Brouillon local. Aucun envoi ni enregistrement.","Ouvrir la messagerie"]
  }[locale];
  return <form className="contact-draft" onChange={()=>setDraft("")} onSubmit={e=>{
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    setDraft("subject="+encodeURIComponent(String(data.get("subject")))+"&body="+encodeURIComponent(String(data.get("message"))));
  }}>
    <label>{subject}<input required name="subject" maxLength={100}/></label>
    <label>{body}<textarea required name="message" maxLength={1500} rows={4}/></label>
    <button type="submit">{action}</button>
    <p role="status">{note}</p>
    {draft&&<div aria-live="polite"><strong>{new URLSearchParams(draft).get("subject")}</strong><p>{new URLSearchParams(draft).get("body")}</p>
      {email&&!demo&&<a className="ed-more" href={"mailto:"+email+"?"+draft}>{open}</a>}</div>}
  </form>;
}
