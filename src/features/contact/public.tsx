import {ArrowRight,ArrowUpRight,Mail,MapPin,Phone} from "lucide-react";
import Link from "next/link";
import type {Locale} from "@/lib/locales";
import {location,street,telephone,type Contact} from "./model";
import {copy} from "./copy";

export function Address({c}:{c:Contact}){
 return <address>{street(c)}<br/>{c.postal}<br/>{location(c)}</address>
}
export function Cards({c,l}:{c:Contact;l:Locale}){
 const t=copy[l];
 return <div className="reach-cards">
  {([[MapPin,t.visit,<Address key="address" c={c}/>,c.directions,t.directions],
    [Phone,t.call,c.phone,telephone(c.phone),t.dial],
    [Mail,t.email,c.email,"mailto:"+c.email,t.write]] as const).map(([Icon,title,detail,href,label],i)=>
    <article key={title}><span className="reach-icon"><Icon aria-hidden/></span><h2>{title}</h2>
     <div>{detail}</div><a href={href} {...(!i?{target:"_blank",rel:"noopener noreferrer"}:{})}>{label}<ArrowUpRight size={18} aria-hidden/></a>
    </article>)}
 </div>
}
export function ContactPreview({c,l}:{c:Contact;l:Locale}){
 const t=copy[l];
 return <section className="reach-preview"><div className="site-container">
   <div><h2>{t.home}</h2><div className="reach-channels">
    <a href={c.directions} target="_blank" rel="noreferrer"><MapPin/>{location(c)}</a>
    <a href={telephone(c.phone)}><Phone/>{c.phone}</a>
    <a href={"mailto:"+c.email}><Mail/>{c.email}</a>
   </div></div>
   <div className="reach-buttons"><Link className="reach-primary" href={"/"+l+"/contact"}>{t.contact}<ArrowRight/></Link>
    <a href={c.directions} target="_blank" rel="noreferrer">{t.directions}<ArrowUpRight/></a></div>
 </div></section>
}
