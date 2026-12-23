"use client";
import {readPreference,savePreference} from "@/lib/dashboard-preferences";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Globe, MessagesSquare, ChartColumn, Search, ArrowUpRight, Bell, BriefcaseBusiness, ChevronDown, ChevronRight, ClipboardList, FileImage,
  BookOpen, FileText, Folder, LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, PanelsTopLeft, Plus, Settings, Tags, Users, X } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { SiteBrandLogo } from "@/components/site/site-brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

const entries = {
  overview: ["/admin/dashboard","Dashboard",LayoutDashboard],
  website:["/admin/website","Website overview",Globe],
  contactSettings:["/admin/website/contact-settings","Contact details",Settings],
  traffic:["/admin/traffic","Website traffic",ChartColumn],
  inbox:["/admin/contact-messages","Contact messages",MessagesSquare],
  engagement:["/admin/engagement","Contact channels",MessagesSquare],
  seo:["/admin/seo","Search visibility",Search],
  reports:["/admin/procurement/reports","Notice reports",ChartColumn],
  procurement:["/admin/cms/procurement","Opportunities",BriefcaseBusiness],
  studio:["/admin/cms/studio","Homepage & appearance",PanelsTopLeft],
  training:["/admin/content/training-modules","Training Modules",BookOpen],
  impactStats:["/admin/content/impact-statistics","Impact Statistics",LayoutDashboard],
  partners:["/admin/content/partners","Partnerships",Users],
  library:["/admin/cms/library","Content & reviews",Folder],
  posts: ["/admin/cms/posts","Posts",FileText],
  pages: ["/admin/cms/pages","Pages",PanelsTopLeft],
  media: ["/admin/cms/media","Media library",FileImage],
  categories: ["/admin/cms/categories","Categories",Folder],
  tags: ["/admin/cms/tags","Tags",Tags],
  users: ["/admin/cms/users","Users",Users],
  health:["/admin/health","System health",Settings],
  settings: ["/admin/cms/settings","Site settings",Settings],
  hiring: ["/admin/recruitment","Recruitment dashboard",LayoutDashboard],
  jobs: ["/admin/recruitment/jobs","Job postings",BriefcaseBusiness],
  applications: ["/admin/recruitment/applications","Applications",ClipboardList],
  communications: ["/admin/recruitment/communications","Communications",MessagesSquare],
  newJob: ["/admin/recruitment/jobs/new","Create a job",Plus],
} as const;
type Key = keyof typeof entries;
type Group = { title:string; keys:Key[] };

export function Workspace({ children, name, organization, email, cms, permissions, pending }: {
  children: ReactNode; name:string; organization:string; email:string; cms:boolean;
  permissions:string[]; pending?:number;
}) {
  const path = usePathname();
  const search=useRef<HTMLDialogElement>(null);
  const [query,filter]=useState("");
  const [locale,language]=useState("en");
  const [compact,setCompact] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  const profile = useRef<HTMLDetailsElement>(null);
  const heading = "Administration Console";
  const can = (p:string) => permissions.includes(p);
  const home = can("cms:read") ? "/admin/dashboard" : "/admin/recruitment";
  const groups:Group[] = [];
  if(can("cms:read")){
    groups.push({title:"Overview",keys:["overview"]});
    groups.push({title:"Website management",keys:can("cms:settings")?["website","studio","contactSettings"]:["website"]});
    groups.push({title:"Content management",keys:can("cms:manage")?["library","pages","posts","media","categories","tags","partners","impactStats","training"]:["library","pages","posts","media"]});
  }
  if(can("recruitment:read")){
    const keys:Key[]=["hiring","jobs","applications"];
    if(can("recruitment:manage"))keys.push("communications","newJob");
    groups.push({title:"Recruitment management",keys});
  }
  if(can("procurement:read"))groups.push({title:"Procurement management",keys:["procurement","reports"]});
  if(can("cms:read")){
    if(can("cms:settings"))groups.push({title:"Engagement",keys:["traffic","engagement","inbox"]});
    groups.push({title:"SEO & marketing",keys:["seo"]});
    if(can("cms:users"))groups.push({title:"Users & security",keys:["users"]});
    if(can("cms:settings"))groups.push({title:"System administration",keys:can("cms:users")?["settings","health"]:["settings"]});
  }
  const current = groups.flatMap(g=>g.keys).filter(k=>{
    const href = entries[k][0];
    return path===href || path.startsWith(href+"/");
  }).sort((a,b)=>entries[b][0].length-entries[a][0].length)[0];
  const title = current ? entries[current][1] : heading;
  const target = current ? entries[current][0] : home;
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>setCompact(readPreference("staff-compact")==="1"));
    const command=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();search.current?.showModal()}};
    document.addEventListener("keydown",command);
    const close = (event:Event) => {
      if (profile.current && !profile.current.contains(event.target as Node)) profile.current.open=false;
    };
    document.addEventListener("pointerdown",close);
    return ()=>{cancelAnimationFrame(frame);document.removeEventListener("keydown",command);document.removeEventListener("pointerdown",close)};
  },[]);
  function menu(small:boolean) {
    return <>
      <Link className="workspace-logo" href={home} onClick={()=>drawer.current?.close()}>
        <SiteBrandLogo className="workspace-mark" onDark />
      </Link>
      <nav aria-label="Staff navigation">
        {groups.map(group=>{
          const links=group.keys.map(k=>{
            const [href,label,Icon]=entries[k];
            return <Link key={k} href={href} aria-label={label} title={label}
              aria-current={k===current?"page":undefined} onClick={()=>drawer.current?.close()}>
              <Icon size={19} aria-hidden="true"/>{!small && <span>{label}</span>}
            </Link>;
          });
          return small ? <div key={group.title}>{links}</div> :
            <details key={group.title} open><summary>{group.title}<ChevronDown size={15}/></summary>{links}</details>;
        })}
      </nav>
      <Link className="workspace-exit" title="View website" aria-label="View website"
        href={"/"+locale} target="_blank" rel="noopener">
        <ArrowUpRight size={18}/>{!small && "View website"}
      </Link>
    </>;
  }
  return <div className={`workspace ${cms?"cms-shell":"recruitment-app"}${compact?" compact":""}`}>
    <a href="#staff-content" className="skip-link">Skip to content</a>
    <aside className="workspace-rail">{menu(compact)}</aside>
    <dialog ref={drawer} className="workspace-drawer" aria-label="Navigation"
      onClick={event=>{ if(event.target===event.currentTarget)drawer.current?.close(); }}>
      <div><button className="icon-control" aria-label="Close navigation" onClick={()=>drawer.current?.close()}><X/></button>{menu(false)}</div>
    </dialog>
    <div className="workspace-body">
      <header className="workspace-bar">
        <button className="icon-control rail-switch" aria-label={compact?"Expand sidebar":"Collapse sidebar"}
          aria-expanded={!compact} onClick={()=>{savePreference("staff-compact",compact?"0":"1");setCompact(!compact)}}>
          {compact?<PanelLeftOpen size={19}/>:<PanelLeftClose size={19}/>}
        </button>
        <button className="icon-control drawer-switch" aria-label="Open navigation" onClick={()=>drawer.current?.showModal()}><Menu size={21}/></button>
        <nav aria-label="Breadcrumb" className="crumbs">
          <Link href={home}>{heading}</Link>{title!==heading && <><ChevronRight size={15}/><Link href={target}>{title}</Link></>}
          {target!==path && <><ChevronRight size={15}/><span>{path.endsWith("/new")?"New":"Details"}</span></>}
        </nav>
        <div className="workspace-tools">
          <><button className="icon-control" onClick={()=>search.current?.showModal()} aria-label="Command search" title="Search (Ctrl K)"><Search size={18}/></button><dialog ref={search} className="command-dialog"><div className="studio"><div className="studio-row"><input aria-label="Search commands" placeholder="Search commands…" value={query} onChange={e=>filter(e.target.value)}/><button onClick={()=>search.current?.close()}>Close</button></div>{groups.flatMap(g=>g.keys).filter(k=>entries[k][1].toLowerCase().includes(query.toLowerCase())).map(k=><Link key={k} onClick={()=>search.current?.close()} href={entries[k][0]}>{entries[k][1]}</Link>)}{query&&can("cms:read")&&<Link onClick={()=>search.current?.close()} href={"/admin/cms/library?q="+encodeURIComponent(query)}>Search pages for “{query}”</Link>}</div></dialog><select aria-label="Website language" value={locale} onChange={e=>language(e.target.value)}><option value="en">EN</option><option value="sw">SW</option><option value="fr">FR</option></select></>
          {pending===undefined&&can("cms:read")&&<Link className="icon-control" aria-label="Content review queue" href="/admin/cms/library?view=review"><Bell size={18}/></Link>}
          {pending!==undefined && <Link className="icon-control review-link" href="/admin/recruitment/applications?status=IN_REVIEW"
            aria-label={pending+" applications in review"} title={pending+" applications in review"}>
            <Bell size={18}/>{pending>0 && <b>{pending>99?"99+":pending}</b>}
          </Link>}
          <ThemeToggle />
          <details ref={profile} className="staff-profile" onKeyDown={event=>{
            if(event.key==="Escape" && profile.current){profile.current.open=false;profile.current.querySelector("summary")?.focus();}
          }}>
            <summary aria-label="Account menu"><span>{name.trim().slice(0,1).toUpperCase()}</span><ChevronDown size={15}/></summary>
            <div><strong>{name}</strong><small>{email}</small><small>{organization}</small>
              <form action={logoutAction}><button type="submit"><LogOut size={16}/>Sign out</button></form>
            </div>
          </details>
        </div>
      </header>
      <main id="staff-content" tabIndex={-1} className={cms?"cms-content":"recruitment-content"}>{children}</main>
    </div>
  </div>;
}
