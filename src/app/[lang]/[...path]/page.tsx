import {socialImage} from "@/features/cms/blocks";
import {PreviewSection} from "@/components/site/editorial";
import {demoMode} from "@/config/demo";
import {headerMenus} from "@/lib/navigation";
import {Overview} from "@/components/site/collections";
import {Library} from "@/components/site/library";
import {guidanceFor} from "@/lib/resource-guides";
import Link from "next/link";
import {SiteLayout} from "@/components/site/site-layout";
import {PageHero} from "@/components/site/page-hero";
import {CmsPageContent} from "@/components/cms/public-page";
import {resolveContent} from "@/lib/public-content";
import {seo} from "@/lib/seo";
import {entry,pagePath,urlFor} from "@/lib/navigation";
import {getMessages} from "@/lib/i18n";

export const instant=false;
type Props={params:Promise<{lang:string;path:string[]}>};
export async function generateMetadata({params}:Props){
  const {lang,path:parts}=await params;
  const path=parts.join("/");
  const r=await resolveContent(lang,path);
  return seo(r.lang,path,r.page?.seoTitle||r.title,r.description,r.index,!r.page&&!!entry(path),socialImage(r.page?.content)??(r.page?.featuredMedia?"/uploads/cms/"+r.page.featuredMedia.storageKey:undefined));
}
export default async function Section({params}:Props){
  const {lang,path:parts}=await params;
  const path=parts.join("/");
  const {lang:l,title,description,links,records,page,parent,index}=await resolveContent(lang,path);
  const m=getMessages(l);
  const demo=await demoMode();
  const heading=headerMenus.flatMap(menu=>menu.links).find(item=>item.path===path)?.label[l]||title;
  const previewText:Record<string,string>={
    projects:"Explore eight fictional projects by region, focus and stage. Select a project to read its field notes.",
    "projects/locations":"Choose a region on the illustrated map to explore a sample project.",
    "media/photo-gallery":"Browse illustrative photographs and video storyboards. Select an image for a closer look.",
    "media/publications":"Find a sample annual report, newsletter or publication by topic and year.",
    "impact/success-stories":"Six fictional stories about how a business, a skill or a shared resource can change daily life.",
    "who-we-are/leadership-governance":"A sample board and management team, with responsibilities for each role.",
    "what-we-do/partnerships":"Explore ways a training centre, local business or community group could contribute."
  };
  const intro=demo&&l==="en"&&!page?previewText[path]||description:description;
  const cards=path==="who-we-are/core-values"?m.about.values:path==="what-we-do/our-approach"?m.home.highlights:[];
  const cta=path==="work-with-us/consultancies"||path==="work-with-us/tenders"?"work-with-us/careers":path.startsWith("media")?"media/news":"what-we-do/programs";
  return <SiteLayout locale={l} messages={m} path={path} title={title} fallbackPath={page?parent:undefined}>
    {page?<CmsPageContent page={page}/>:<PageHero eyebrow={parent?entry(parent)?.label[l]??m.header.home:"Hand in Hand Eastern Africa"} title={heading} description={intro}/>}
    {demo&&<PreviewSection path={path} locale={l}/>}
    <section className="site-container directory" aria-label={title}>
      {!page&&<Overview path={path} locale={l}/>}
      {!page&&path==="who-we-are/history"&&<p>{m.about.storySecond}</p>}
      {!page&&path==="who-we-are/mission-vision"&&<ul className="site-check-list">{m.home.missionPoints.map(text=><li key={text}>{text}</li>)}</ul>}
      {!index&&<p>{guidanceFor(path,l)}</p>}
      {cards.length>0&&!page&&<div className="directory-grid">{cards.map(card=><div key={card.title}><h2>{card.title}</h2><p>{card.description}</p></div>)}</div>}
      {!!links.length&&<div className="directory-grid">{links.map(c=><Link key={c.path} href={urlFor(l,c.path)}>{c.label[l]} <span aria-hidden>→</span></Link>)}</div>}
      {!!records.length&&<Library title={title} locale={l} items={records.map(r=>({title:r.title,kind:title,summary:"",href:urlFor(l,pagePath(r.slug))}))}/>}
      <div className="directory-actions">
        <Link className="site-button site-button-blue" href={urlFor(l,"contact")}>{m.header.contact}</Link>
        {!links.some(c=>c.path===cta)&&<Link className="site-text-link" href={urlFor(l,cta)}>{entry(cta)?.label[l]} →</Link>}
      </div>
    </section>
  </SiteLayout>;
}
