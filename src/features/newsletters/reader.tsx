import {Gallery} from "./gallery";
import {Transcript} from "./transcript";
import Image from "next/image";
import Link from "next/link";
import {ArrowLeft,ArrowRight,ArrowUp,BookOpen,Download,Expand} from "lucide-react";
import type {Locale} from "@/lib/locales";
import {editions,words} from "./catalog";
import issues from "./issues.json";

type Edition=typeof editions[number];
function DownloadIssue({issue,l}:{issue:Edition;l:Locale}){
 const data=issues.find(i=>i.slug===issue.slug)!;
 return <a className="journal-file" download={"HIHEA-TZ-"+issue.slug+".pdf"} href={"/newsletters/"+issue.slug+"/issue.pdf"}><Download size={17} aria-hidden/>{words[l][3]} · {data.mb} MB</a>
}
export function Archive({l}:{l:Locale}){
 const t=words[l];
 return <section className="journal site-container">
 <h1>{t[0]}</h1>
 <div className="journal-grid">
 {editions.map((issue,i)=>{
 const href="/"+l+"/media/newsletters/"+issue.slug;
 return <article className="journal-card" key={issue.slug}>
 <Link href={href} className="journal-image" aria-label={issue.title}>
 <Image src={"/newsletters/"+issue.slug+"/"+issue.cover} alt={issue.alt} fill unoptimized loading={i?"lazy":"eager"}/>
 {i===0&&<span>{t[1]}</span>}</Link>
 <div className="journal-copy">
 <div className="journal-meta"><BookOpen size={16} aria-hidden/><span lang="en">{issue.period}</span> · {issues[i].pages.length} {t[5]} · {t[9]}</div>
 <h2 lang="en"><Link href={href}>{issue.title}</Link></h2>
 <p lang="en">{issue.intro}</p>
 <Link className="journal-feature" lang="en" href={href+"#page-"+issue.feature.page}>{issue.feature.label} <ArrowRight size={16} aria-hidden/></Link>
 <div className="journal-actions"><Link className="journal-read" href={href}>{t[2]} <ArrowRight size={18}/></Link><DownloadIssue issue={issue} l={l}/></div>
 </div></article>;
 })}
 </div>
 </section>
}
const spreads:Record<number,string>={
 17:"Exhibitors present their products to visitors at Saba Saba.",
 21:"Visitors and exhibitors exchange products and talk beside trade fair stalls.",
 28:"Participants sign documents and present poultry products at an exhibition."
};
export function Reader({issue,l}:{issue:Edition;l:Locale}){
 const t=words[l],data=issues.find(d=>d.slug===issue.slug)!;
 const base="/newsletters/"+issue.slug+"/";
 return <div className="journal site-container">
 <div className="journal-actions"><Link className="journal-file" href={"/"+l+"/media/newsletters"}><ArrowLeft size={17}/>{t[10]}</Link><DownloadIssue issue={issue} l={l}/></div>
 <header className="journal-intro" lang="en"><Image src={base+issue.cover} alt={issue.alt} unoptimized width={760} height={505} loading="eager"/><div><strong>{issue.period} · {data.pages.length} pages · English</strong><h1>{issue.title}</h1><p>{issue.intro}</p><a className="journal-feature" href={"#page-"+issue.feature.page}>{issue.feature.label} <ArrowRight size={16} aria-hidden/></a></div></header>
 <nav className="journal-index" id="contents" aria-label={t[6]}><h2>{t[6]}</h2>
 {issue.chapters.map(([n,label])=><a key={n} href={"#page-"+n} lang="en"><b>{String(n).padStart(2,"0")}</b>{label}</a>)}</nav>
 {data.pages.map((page,i)=>{
 const n=i+1;
 const title=issue.chapters.filter(([start])=>start<=n).at(-1)![1];
 const photos=page.photos.filter(pic=>!(issue.slug==="july-october-2026"&&(pic==="photo-13-1.webp"||n===1&&pic==="photo-1-2.webp")));
 const full=base+"page-"+n+".webp";
 return <article className="journal-page" key={n} id={"page-"+n}>
 <div className="journal-original">
 <a href={full}><Image unoptimized src={full} width={1191} height={1685} alt={t[7]+" "+n}/><span><Expand size={16}/>{t[8]}</span></a>
 </div>
 <div className="journal-story">
 <div className="journal-meta">{t[7]} {n} / {data.pages.length}</div>
 <h2 lang="en">{title}</h2>
 <div lang="en" className="journal-text"><Transcript text={page.text||spreads[n]}/></div>
 {!!photos.length&&<Gallery l={l} label={t[11]+" · "+t[7]+" "+n} photos={photos.map((pic,k)=>({src:base+pic,alt:page.captions[k]||title}))}/>}
 <a className="journal-file" href="#contents"><ArrowUp size={16}/>{t[13]}</a>
 </div>
 </article>
 })}
 </div>
}
