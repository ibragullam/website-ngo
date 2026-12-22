"use client";

import { ArrowUpRight, BriefcaseBusiness, Building2, ChartNoAxesCombined, Compass, FolderOpen, Newspaper, Search, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/lib/locales";
import { entry, urlFor } from "@/lib/navigation";
import styles from "./site-directory.module.css";

const sections = [
  ["who-we-are", Users], ["what-we-do", Building2], ["projects", FolderOpen],
  ["impact", ChartNoAxesCombined], ["media", Newspaper], ["work-with-us", BriefcaseBusiness],
  ["", Compass],
] as const;

const words = {
  en:["Search by page name or URL", "Quick links", "No pages found. Try a different search.", "Pages"],
  sw:["Tafuta kwa jina au anwani ya ukurasa", "Viungo vya haraka", "Hakuna kurasa zilizopatikana. Jaribu tena.", "Kurasa"],
  fr:["Rechercher par nom ou URL", "Liens rapides", "Aucune page trouvée. Essayez un autre terme.", "Pages"],
};

type PageLink = {path:string; label:string};

export function SiteDirectory({locale, title, routes}: {locale:Locale; title:string; routes:PageLink[]}) {
  const [text, setText] = useState("");
  const [search,quick,empty,pages] = words[locale];
  const normalize = (s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
  const terms = normalize(text.trim()).split(/\s+/);
  const matches = routes.filter(r=>r.path!=="site-map" && terms.every(term=>
    normalize(r.label+" "+urlFor(locale,r.path)).includes(term)));
  return <section className={styles.directory}>
    <header>
      <div className="site-container">
        <h1>{title}</h1>
        <label>
          <Search size={21} aria-hidden/>
          <input type="search" value={text} onChange={e=>setText(e.target.value)} aria-label={search} placeholder={search}/>
        </label>
      </div>
    </header>
    <div className="site-container">
      <p role="status">{matches.length ? pages+" · "+matches.length : empty}</p>
      <div className={styles.grid}>
        {sections.map(([root,Icon])=>{
          const items = matches.filter(({path})=>root ? path===root || path.startsWith(root+"/") :
            !sections.some(([key])=>key && (path===key || path.startsWith(key+"/"))));
          if (!items.length) return null;
          return <section key={root}>
            <h2><Icon aria-hidden size={23}/>{root ? entry(root)?.label[locale] : quick}</h2>
            <ul>{items.map(({path,label})=><li key={path}>
              <Link href={urlFor(locale,path)} prefetch={false}>
                <span>{root && path===root && label===entry(root)?.label[locale] ? {en:"Overview",sw:"Muhtasari",fr:"Vue d’ensemble"}[locale] : label}<small>{urlFor(locale,path)}</small></span>
                <ArrowUpRight size={18} aria-hidden/>
              </Link>
            </li>)}</ul>
          </section>;
        })}
      </div>
    </div>
  </section>;
}
