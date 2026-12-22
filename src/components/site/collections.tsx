import { MissionVision } from "@/components/site/mission";
import {projects,projectFor} from "@/lib/project-directory";
import Link from "next/link";
import type {Locale} from "@/lib/locales";
import {entry,pagePath,urlFor} from "@/lib/navigation";
import {pages,related} from "@/lib/public-content";
import {Library} from "./library";
import {getMessages} from "@/lib/i18n";
import {ArrowRight,MapPinned,MessagesSquare} from "lucide-react";
import Image from "next/image";
import {prisma} from "@/lib/prisma";
import {published} from "@/lib/public-content";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {excerpt} from "@/features/cms/blocks";

export async function PublishedHighlights({locale}:{locale:Locale}){
  const rows=await pages(locale);
  const copy={
    en:["Explore ongoing and completed projects, or find work by location.","See how communities describe change, alongside impact figures and annual reports.","View all projects","Explore success stories"],
    sw:["Chunguza miradi inayoendelea na iliyokamilika, au tafuta miradi kwa eneo.","Soma hadithi za jamii na uangalie takwimu za matokeo na ripoti za mwaka.","Miradi yote","Soma hadithi za mafanikio"],
    fr:["Découvrez les projets en cours et terminés ou recherchez une zone d’intervention.","Retrouvez les récits des communautés, les indicateurs d’impact et les rapports annuels.","Voir tous les projets","Lire les témoignages"]
  }[locale];
  const groups=[
    {path:"projects",Icon:MapPinned,links:["projects/locations","projects/ongoing","projects/completed"]},
    {path:"impact/success-stories",Icon:MessagesSquare,links:["impact","impact/statistics","impact/annual-reports"]}
  ];
  const groupsWithItems=groups.map(g=>({...g,items:related(g.path,rows).slice(0,3)}));
  const slugs=groupsWithItems.flatMap(g=>g.items.map(r=>r.slug));
  const features=slugs.length?await prisma.cmsPage.findMany({
    where:{organizationId:await findCmsOrganizationId(),locale,...published(),slug:{in:slugs}},
    select:{slug:true,title:true,content:true,seoDescription:true,featuredMedia:{select:{storageKey:true,altText:true}}}
  }):[];
  return <div className="home-collections"><div className="site-container home-collection-grid">
    {groupsWithItems.map(({path,Icon,links,items},i)=><section className="home-collection" key={path} aria-labelledby={"collection-"+i}>
      <div className="collection-title"><span><Icon size={25} aria-hidden/></span><h2 id={"collection-"+i}>{entry(path)?.label[locale]}</h2></div>
      <p>{copy[i]}</p>
      <div className="collection-items">
        {path==="projects"&&projects.filter(p=>!items.some(r=>projectFor(r)===p)).slice(0,3-items.length).map(p=><Link key={p.id} href={p.path?urlFor(locale,p.path):urlFor(locale,path)+"#"+p.id}><strong lang="en">{p.title}</strong><ArrowRight size={18} aria-hidden/></Link>)}
        {items.map(item=>{
          const page=features.find(x=>x.slug===item.slug);
          if(!page)return null;
          const image=page.featuredMedia;
          return <Link key={page.slug} href={urlFor(locale,pagePath(page.slug))}>
            {image&&<Image src={"/uploads/cms/"+image.storageKey} alt={image.altText||""} width={98} height={80} unoptimized/>}
            <span><strong>{page.title}</strong><small>{page.seoDescription||excerpt(page.content)}</small></span>
            <ArrowRight size={18} aria-hidden/>
          </Link>
        })}
        {links.slice(0,items.length?1:3).map(link=><Link key={link} href={urlFor(locale,link)}>{entry(link)?.label[locale]}<ArrowRight size={18} aria-hidden/></Link>)}
      </div>
      <Link className="site-button site-button-blue" href={urlFor(locale,path)}>{copy[i+2]}<ArrowRight aria-hidden size={17}/></Link>
    </section>)}
  </div></div>
}
export function Overview({path,locale}:{path:string;locale:Locale}){
  const m=getMessages(locale);
  if(path==="who-we-are")return <article className="ed-panel">
    <nav className="inline-topics">{[m.about.storyLabel,m.home.missionLabel,m.about.valuesLabel].map((title,i)=><a key={title} href={"#topic-"+i}>{title}</a>)}</nav>
    <h2 id="topic-0">{m.about.storyTitle}</h2><p>{m.about.storyFirst}</p><p>{m.about.storySecond}</p>
    <div id="topic-1"><MissionVision locale={locale} /></div>
    <h2 id="topic-2">{m.about.valuesTitle}</h2>
    <div className="ed-steps">{m.about.values.map(v=><div key={v.title}><h3>{v.title}</h3><p>{v.description}</p></div>)}</div>
  </article>;
  if(path==="what-we-do")return <article className="ed-panel">
    <h2>{m.programs.introTitle}</h2><p>{m.programs.introDescription}</p>
    <div className="ed-steps">{m.programs.items.map(p=><div key={p.name}><h3>{p.name}</h3><p>{p.description}</p></div>)}</div>
  </article>;
  return null;
}

export async function CrossLinks({path,locale}:{path:string;locale:Locale}){
  const groups=[["media/news","media/events"],["media/photo-gallery","media/video-gallery"],["media/publications","media/newsletters","impact/annual-reports"]];
  const group=groups.find(g=>g.includes(path));
  if(!group)return null;
  const rows=await pages(locale);
  const items=group.filter(p=>p!==path).flatMap(p=>related(p,rows).map(item=>({
    kind:entry(p)!.label[locale],title:item.title,summary:"",href:urlFor(locale,pagePath(item.slug))
  })));
  return <div className="site-container ed-panel related-links">
    <nav className="inline-topics">{group.map(p=><Link key={p} href={urlFor(locale,p)} aria-current={p===path?"page":undefined}>{entry(p)?.label[locale]}</Link>)}</nav>
    {!!items.length&&<Library title={path} locale={locale} items={items}/>}
  </div>;
}
