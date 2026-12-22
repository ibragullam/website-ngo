"use client";

import {ChevronDown, Menu, X, Mail, Phone, MapPin, Globe2} from "lucide-react";
import {destination} from "@/features/cms/design";
import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";
import {ThemeToggle} from "@/components/theme-toggle";
import {useEffect, useRef, useState} from "react";
import {activeLink,headerMenus,headerActions,urlFor} from "@/lib/navigation";
import { WorkMenu } from "./work-menu";
import styles from "./work-menu.module.css";
import {SiteBrandLogo} from "./site-brand-logo";
import {isLocale,localeOptions,type Locale} from "@/lib/locales";
import type {SiteMessages} from "@/lib/i18n";

export function SiteHeader({groups=headerMenus,design,locale, messages, logoUrl, websiteName, fallbackPath, email,phone,office,directions,social=[], demo=false}:{
  groups?:typeof headerMenus;design?:{utility:boolean;language:boolean;toggle:boolean};locale:Locale; messages:SiteMessages; logoUrl?:string; websiteName?:string; fallbackPath?:string;
  email?:string;phone?:string;office?:string;directions?:string;social?:{name:string;url:string}[];demo?:boolean;
}){
  const current=usePathname().split("/").slice(2).join("/");
  const selected=activeLink(current);
  const router=useRouter();
  const [drawer,setDrawer]=useState(false);
  const [open,setOpen]=useState("");
  const root=useRef<HTMLElement>(null);
  const toggle=useRef<HTMLButtonElement>(null);
  function close(){setOpen("");setDrawer(false)}
  useEffect(()=>{
    const onScroll=()=>root.current?.classList.toggle("compact",window.scrollY>70);
    function outside(e:Event){if(!root.current?.contains(e.target as Node))close()}
    const media=matchMedia("(min-width:1200px)");
    media.addEventListener("change",close);
    onScroll();
    window.addEventListener("scroll",onScroll,{passive:true});
    document.addEventListener("pointerdown",outside);
    document.addEventListener("focusin",outside);
    return ()=>{
      media.removeEventListener("change",close);
      window.removeEventListener("scroll",onScroll);
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("focusin",outside);
    };
  },[]);
  return <header ref={root} className="site-header" onClick={e=>{if((e.target as Element).closest("a"))close()}} onKeyDown={e=>{
    if(e.key!=="Escape")return;
    if(open){root.current?.querySelector<HTMLButtonElement>("#toggle-"+open)?.focus();setOpen("")}
    else if(drawer){close();toggle.current?.focus()}
  }}>
    <a className="skip-link" href="#main-content">{{en:"Skip to content",sw:"Nenda kwenye maudhui",fr:"Aller au contenu"}[locale]}</a>
    {design?.utility!==false&&<div className="utility"><div className="site-container">
      {demo?<span className="demo-flag">{{en:"Demo · Fictional content",sw:"Onyesho · Maudhui ya mfano",fr:"Démo · Contenu fictif"}[locale]}</span>:
        <Link href={urlFor(locale,"contact")}><Mail size={15}/>{messages.header.contact}</Link>}
      {email&&<a className="wide-detail" href={"mailto:"+email}><Mail size={14}/>{email}</a>}
      {phone&&<a className="wide-detail" href={"tel:"+phone.replace(/[^+0-9]/g,"")}><Phone size={14}/>{phone}</a>}
      {office&&<a className="wide-detail" href={directions} target="_blank" rel="noreferrer"><MapPin size={14}/>{office}</a>}
      {social.map(x=><a key={x.name} className="wide-detail utility-social" href={x.url}>{x.name}</a>)}
      {design?.language!==false&&<label><Globe2 size={15}/><select id="site-language" aria-label={messages.header.language} value={locale} onChange={e=>{
        const next=e.currentTarget.value;
        if(isLocale(next)){close();router.push(urlFor(next,fallbackPath??current)+(fallbackPath===undefined?window.location.search+window.location.hash:""))}
      }}>{localeOptions.map(o=><option key={o.code} value={o.code}>{o.label}</option>)}</select></label>}
      {design?.toggle!==false&&<ThemeToggle locale={locale}/>}
    </div></div>}
    <div className="site-nav">
      <Link className="site-brand" href={urlFor(locale,"")} aria-label={websiteName?websiteName+" · "+messages.header.home:messages.header.homeLabel}>
        <SiteBrandLogo alt={websiteName} src={logoUrl} className="site-brand-logo"/>
      </Link>
      <button ref={toggle} type="button" aria-expanded={drawer} aria-controls="public-navigation"
        className="site-menu-toggle" aria-label={drawer?messages.header.menuClose:messages.header.menuOpen}
        onClick={()=>drawer?close():setDrawer(true)}>{drawer?<X/>:<Menu/>}</button>
      <nav id="public-navigation" aria-label={messages.header.mainNav} className={"site-nav-links"+(drawer?" is-open":"")}>
        {groups.map(({id,label,links})=>{
          const expanded=open===id;
          // Preserve custom CMS navigation and order when the editor changes destinations.
          const grouped=id==="work" && links.length===headerMenus[1].links.length &&
            links.every((item,i)=>item.path===headerMenus[1].links[i].path);
          const active=links.some(x=>x.path===selected)||(id==="media"&&current==="media")||(id==="opportunities"&&current==="work-with-us");
          return <div key={id} className="nav-group" onBlur={e=>{
            if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setOpen(v=>v===id?"":v);
          }}>
            <button id={"toggle-"+id} type="button" className={"nav-trigger"+(active?" is-active":"")} aria-expanded={expanded}
              aria-controls={"links-"+id} onClick={()=>setOpen(expanded?"":id)}
              onKeyDown={e=>{if(e.key==="ArrowDown"){e.preventDefault();setOpen(id);requestAnimationFrame(()=>root.current?.querySelector<HTMLAnchorElement>("#links-"+id+" a")?.focus())}}}>
              {label[locale]}<ChevronDown size={15} aria-hidden/>
            </button>
            <div hidden={!expanded} id={"links-"+id} className={grouped ? "nav-list "+styles.panel : "nav-list"} onKeyDown={e=>{
              if(!["ArrowDown","ArrowUp","Home","End"].includes(e.key))return;
              e.preventDefault();
              const nodes=Array.from(e.currentTarget.querySelectorAll("a"));
              const i=nodes.indexOf(e.target as HTMLAnchorElement);
              nodes[e.key==="Home"?0:e.key==="End"?nodes.length-1:(i+(e.key==="ArrowDown"?1:-1)+nodes.length)%nodes.length].focus();
            }}>
              {grouped ? <WorkMenu links={links} locale={locale} current={current} selected={selected}/> : links.map(item=><Link key={item.path} href={destination(locale,item.path)}
                className={selected===item.path?"chosen":""} aria-current={current===item.path?"page":undefined}>{item.label[locale]}</Link>)}
            </div>
          </div>;
        })}
        {headerActions.map(({path,label})=><Link key={path} href={urlFor(locale,path)}
          className={path==="donate"?"site-nav-cta":current===path?"is-active":""}
          aria-current={current===path?"page":undefined}>{label[locale]}</Link>)}
        {drawer&&(phone||email)&&<div className="reach-mobile">
          {phone&&<a href={"tel:"+phone.replace(/[^+0-9]/g,"")}><Phone size={17}/>{phone}</a>}
          {email&&<a href={"mailto:"+email}><Mail size={17}/>{email}</a>}
        </div>}
      </nav>
    </div>
  </header>;
}
