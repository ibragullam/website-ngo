import Image from "next/image";
import Link from "next/link";
import {ArrowRight,MapPinned,MessageCircle,Camera} from "lucide-react";
import {projects,projectFor} from "@/lib/project-directory";
import {entry,pagePath,urlFor} from "@/lib/navigation";
import type {Locale} from "@/lib/locales";
import {ftf} from "./ftf";

const photography:Record<string,[string,string]>={
 "new-gunvor":["2025-overview/photo-4-1","45%"],
 "inua-hilt-iv":["quarter-one-2026/photo-5-2","42%"],
 "future-entr":["july-october-2026/photo-4-1","42%"],
 fid:["quarter-one-2026/photo-5-1","45%"],
 ftf:["quarter-one-2026/photo-1-1","36%"],
 "rural-women":["july-october-2026/photo-1-1","32%"],
 "scaling-up":["2025-overview/photo-1-1","50%"],
 "digital-enterprises-ii":["quarter-one-2026/photo-14-1","40%"],
 "breaking-barriers":["july-october-2026/photo-12-2","45%"]
};

const labels={
 en:["Ask about this project","About the project","Our work in Tanzania","Explore projects","Photographs from our newsletters illustrate our work across Tanzania and may show other projects."],
 sw:["Uliza kuhusu mradi huu","Kuhusu mradi","Kazi yetu Tanzania","Chunguza miradi","Picha kutoka kwenye vijarida vyetu zinaonyesha kazi yetu Tanzania na zinaweza kuonyesha miradi mingine."],
 fr:["Poser une question","À propos du projet","Nos actions en Tanzanie","Explorer les projets","Les photos de nos lettres d’information illustrent nos activités en Tanzanie et peuvent présenter d’autres projets."]
};

export function ProjectHero({locale,description}:{locale:Locale;description:string}){
 return <header className="portfolio-cover">
  <Image src="/newsletters/2025-overview/photo-3-1.webp" fill unoptimized loading="eager" alt=""/>
  <div className="site-container">
   <span>{labels[locale][2]}</span>
   <h1>{entry("projects")!.label[locale]}</h1>
   <p>{description}</p>
   <Link href={urlFor(locale,"projects/locations")}><MapPinned size={19} aria-hidden/>{entry("projects/locations")!.label[locale]}<ArrowRight size={18} aria-hidden/></Link>
  </div>
 </header>;
}

export function ProjectDirectory({locale,records}:{locale:Locale;records:{slug:string;title:string}[]}){
 const [ask,read,,explore,note]=labels[locale];
 const locations:Record<string,string>={"new-gunvor":"Singida · Dodoma","inua-hilt-iv":"Singida · Manyara",ftf:ftf[locale].location,"breaking-barriers":"Arusha"};
 return <>
 <div className="portfolio-heading">
  <h2>{explore}</h2>
  <nav aria-label={explore}>
   {["projects/ongoing","projects/completed","projects/locations"].map(path=><Link key={path} href={urlFor(locale,path)}>{entry(path)!.label[locale]}<ArrowRight aria-hidden size={15}/></Link>)}
  </nav>
 </div>
 <ol className="ngo-projects">
  {projects.map((p,i)=>{
    const published=records.find(r=>projectFor(r)===p);
    const detail=published?pagePath(published.slug):p.path;
    const [photo,focus]=photography[p.id];
    const title=published?.title??p.title;
    return <li id={p.id} key={p.id}>
      <div className="portfolio-photo">
       <Image src={"/newsletters/"+photo+".webp"} fill unoptimized alt="" style={{objectPosition:"50% "+focus}}/>
       <span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
       {locations[p.id]&&<small><MapPinned aria-hidden size={16}/>{locations[p.id]}</small>}
      </div>
      <h2 lang={published?locale:"en"}>{title}</h2>
      <Link href={detail?urlFor(locale,detail):urlFor(locale,"contact")+"?project="+p.id+"#enquiry"}>
       {detail?read:ask}<span className="sr-only"> · {title}</span>
       {detail?<ArrowRight size={18} aria-hidden/>:<MessageCircle size={18} aria-hidden/>}
      </Link>
    </li>;
  })}
 </ol>
 <p className="portfolio-credit"><Camera aria-hidden size={18}/>{note}</p>
 </>;
}
