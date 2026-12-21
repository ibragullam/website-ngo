"use client";
import {useState,type FormEvent} from "react";
import {ArrowUpRight,CheckCircle2,MapPin,Send} from "lucide-react";
import {copy} from "./copy";
import {enquiry,subjectLabel,type Contact} from "./model";
import type {Locale} from "@/lib/locales";
import {Address} from "./public";
import {ContactDraft} from "@/components/site/contact-draft";

export function ContactForm({c,l,demo,partnership,project}:{project?:string;partnership?:boolean;c:Contact;l:Locale;demo:boolean}){
 const t=copy[l];
 const [busy,pending]=useState(false);
 const [errors,mark]=useState<string[]>([]);
 const [result,report]=useState<"ok"|"limit"|"invalid"|"failed"|"duplicate"|"disabled">();
 if(!c.form)return <p>{t.disabled}</p>;
 if(demo)return <ContactDraft locale={l} email={c.email} demo/>;
 const attrs=(key:string)=>({name:key,"aria-invalid":errors.includes(key),"aria-describedby":errors.includes(key)?"err-"+key:undefined});
 const error=(key:string)=>errors.includes(key)&&<small id={"err-"+key}>{key==="message"?t.hint:key==="email"?t.invalid+" · name@example.org":key==="phone"?t.invalid+" · 6–15":t.invalid}</small>;
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(busy)return;
  const form=event.currentTarget;
  const data=enquiry.safeParse({...Object.fromEntries(new FormData(form)),locale:l});
  if(!data.success){
   const fields=data.error.issues.map(i=>String(i.path[0]));
   mark(fields);report("invalid");
   (form.elements.namedItem(fields[0]) as HTMLElement)?.focus();return;
  }
  mark([]);report(undefined);pending(true);
  try{
   const r=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data.data),signal:AbortSignal.timeout(16000)});
   const {code}=await r.json();
   if(r.status===201&&code==="ok"){form.reset();report("ok")}
   else report(r.status===409?"duplicate":r.status===429?"limit":r.status===403?"disabled":r.status===400?"invalid":"failed");
  }catch{report("failed")}finally{pending(false)}
 }
 return <form className="reach-form" onSubmit={submit} noValidate onChange={e=>{
    report(undefined);mark(errors.filter(k=>k!==e.target.name));
 }}>
  <fieldset disabled={busy}>
   {([["name",t.name,"text","name"],["email",t.address,"email","email"],["phone",t.phone,"tel","tel"],["company",t.company,"text","organization"]] as const).map(([key,label,type,auto],i)=>
    <label key={key}>{label}<input {...attrs(key)} autoComplete={auto} type={type} required={i<2} maxLength={[120,254,30,150][i]}/>{error(key)}</label>)}
   <label className="reach-wide">{t.category}<select defaultValue={project?c.categories.find(s=>s==="Programs & Projects"):partnership?c.categories.find(s=>s==="Partnership Opportunity"):undefined} {...attrs("category")} required>{c.categories.map(s=><option key={s} value={s}>{subjectLabel(s,l)}</option>)}</select></label>
   <label className="reach-wide">{t.message}<textarea defaultValue={project?({en:"Please send me more information about ",sw:"Naomba maelezo zaidi kuhusu ",fr:"Je souhaite en savoir plus sur "}[l]+project+"."):""} {...attrs("message")} rows={5} required minLength={10} maxLength={3000}/>{error("message")}<span>{t.hint}</span></label>
   <label hidden style={{display:"none"}} aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
   <label className="reach-wide reach-consent"><input type="checkbox" {...attrs("consent")} required/>{t.consent}{error("consent")}</label>
   <div className="reach-buttons reach-wide">
    <button type="submit" className="reach-primary">{busy?t.pending:t.send}<Send size={16}/></button>
    <button type="button" onClick={e=>{
     const f=new FormData(e.currentTarget.form!);
     const body=["name","email","phone","company","message"].map(k=>String(f.get(k)||"")).filter(Boolean).join("\n");
     window.location.href="mailto:"+c.email+"?subject="+encodeURIComponent(String(f.get("category")))+"&body="+encodeURIComponent(body);
    }}>{t.draft}<ArrowUpRight size={16}/></button>
   </div>
  </fieldset>
  <div aria-live="polite">{result&&<p className="reach-result" data-ok={result==="ok"}>{result==="ok"&&<CheckCircle2 size={18}/>} {t[result]} {result==="ok"&&c[l]}</p>}</div>
 </form>
}

export function OfficeMap({c,l}:{c:Contact;l:Locale}){
 const [open,setOpen]=useState(false),[ready,setReady]=useState(false);
 const t=copy[l];
 return <aside className="reach-office">
  <div className="reach-illustration">
   {open&&c.embed?<><iframe src={c.embed} title={t.visit+" · "+c.city} referrerPolicy="no-referrer" onLoad={()=>setReady(true)} className={ready?"ready":""}/>{!ready&&<div className="reach-loader"/>}</>:
    <div><MapPin size={46} strokeWidth={1.6}/><strong>{c.city}</strong><span>{c.country}</span>
    {c.embed&&<><button onClick={()=>setOpen(true)}>{t.load}</button><small>{t.privacy}</small></>}</div>}
  </div>
  <div className="reach-office-info"><h2>{c.organization}</h2><Address c={c}/>
   <div className="reach-buttons"><a className="reach-primary" href={c.directions} target="_blank" rel="noreferrer">{t.directions}<ArrowUpRight/></a>
    <a href={c.directions} target="_blank" rel="noreferrer">{t.maps}</a></div>
  </div>
 </aside>
}
