import { SiteDirectory } from "@/components/site/site-directory";
import { publicRoutes } from "@/lib/public-routes";
import { Safeguarding } from "@/features/safeguarding/section";
import { MissionVision } from "@/components/site/mission";
import {ftf} from "@/components/site/ftf";
import {inua} from "@/components/site/inua";
import {ProjectProfile,overview} from "@/components/site/new-gunvor";
import {Approach} from "@/components/site/approach";
import {ProjectDirectory,ProjectHero} from "@/components/site/project-directory";
import {projectFor,projects} from "@/lib/project-directory";
import {Archive} from "@/features/newsletters/reader";
import {Impact} from "@/features/impact/section";
import {PartnerDirectory} from "@/features/partners/section";
import {copy as partnerCopy} from "@/features/partners/model";
import {ProjectLocations} from "@/components/site/project-locations";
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
  const summaries:Record<string,string>={"projects/ftf":ftf[r.lang].overview,"projects/inua-hilt-iv":inua[r.lang].overview,"projects/new-gunvor":overview[r.lang]};
  return seo(r.lang,path,r.page?.seoTitle||r.title,r.page?r.description:summaries[path]??r.description,r.index,!r.page&&(!!entry(path)||Object.hasOwn(summaries,path)),socialImage(r.page?.content)??(r.page?.featuredMedia?"/uploads/cms/"+r.page.featuredMedia.storageKey:undefined));
}
export default async function Section({params}:Props){
  const {lang,path:parts}=await params;
  const path=parts.join("/");
  const {lang:l,title,description,links,records,page,parent,index}=await resolveContent(lang,path);
  const m=getMessages(l);
  const profile=projects.find(p=>p.path===path);
  if(path==="site-map") {
    const routes=await publicRoutes(l);
    return <SiteLayout locale={l} messages={m} path={path} title={title}>
      <SiteDirectory locale={l} title={title} routes={routes.map(({path,label})=>({path,label}))}/>
    </SiteLayout>;
  }
  if(profile&&!page)return <SiteLayout locale={l} messages={m} path={path} title={title}><ProjectProfile l={l} id={profile.id}/></SiteLayout>;
  if(path==="what-we-do/safeguarding") return (
    <SiteLayout locale={l} messages={m} path={path} title={title}>
      {page && <CmsPageContent page={page}/>}
      <Safeguarding locale={l} hasTitle={!!page}/>
    </SiteLayout>
  );
  if(path==="what-we-do/our-approach")return <SiteLayout locale={l} messages={m} path={path} title={title}>{page&&<CmsPageContent page={page}/>}<Approach locale={l} hasTitle={!!page}/></SiteLayout>;
  if(path==="media/newsletters")return <SiteLayout locale={l} messages={m} path={path} title={title}><Archive l={l}/>{page&&<CmsPageContent page={page}/>}</SiteLayout>;
  if(path==="what-we-do/partnerships")return <SiteLayout locale={l} messages={m} path={path} title={title}>{page?<CmsPageContent page={page}/>:<PageHero eyebrow={partnerCopy[l].tag} title={partnerCopy[l].title} description={partnerCopy[l].intro}/>}<PartnerDirectory l={l}/></SiteLayout>;
  const demo=await demoMode();
  const heading=headerMenus.flatMap(menu=>menu.links).find(item=>item.path===path)?.label[l]||title;
  const previewText:Record<string,string>={

    "projects/locations":"Choose a region on the illustrated map to explore a sample project.",
    "media/photo-gallery":"Browse illustrative photographs and video storyboards. Select an image for a closer look.",
    "media/publications":"Find a sample annual report, newsletter or publication by topic and year.",
    "impact/success-stories":"Six fictional stories about how a business, a skill or a shared resource can change daily life.",
    "who-we-are/leadership-governance":"A sample board and management team, with responsibilities for each role.",
    "what-we-do/partnerships":"Explore ways a training centre, local business or community group could contribute."
  };
  const otherRecords=path==="projects"?records.filter(r=>!projectFor(r)):records;
  const locations=path==="projects/locations";
  const intro=demo&&l==="en"&&!page?previewText[path]||description:description;
  const cards=path==="who-we-are/core-values"?m.about.values:[];
  const cta=path==="work-with-us/consultancies"||path==="work-with-us/tenders"?"work-with-us/careers":path.startsWith("media")?"media/news":"what-we-do/programs";
  return <SiteLayout locale={l} messages={m} path={path} title={title} fallbackPath={page?parent:undefined}>
    {locations&&<ProjectLocations locale={l} hasTitle={!!page}/>}
    {page?<CmsPageContent page={page}/>:path==="projects"?<ProjectHero locale={l} description={description}/>:!locations&&<PageHero eyebrow={parent?entry(parent)?.label[l]??m.header.home:"Hand in Hand Eastern Africa"} title={heading} description={intro}/>}
    {(path==="impact"||path==="impact/statistics")&&<Impact l={l} page/>}
    {demo&&path!=="projects"&&<PreviewSection path={path} locale={l}/>}
    <section className="site-container directory" aria-label={title}>
      {path==="projects"&&<ProjectDirectory locale={l} records={records}/>}
      {!page&&<Overview path={path} locale={l}/>}
      {!page&&path==="who-we-are/history"&&<p>{m.about.storySecond}</p>}
      {!page&&path==="who-we-are/mission-vision"&&<MissionVision locale={l} />}
      {!locations&&!index&&<p>{guidanceFor(path,l)}</p>}
      {cards.length>0&&!page&&<div className="directory-grid">{cards.map(card=><div key={card.title}><h2>{card.title}</h2><p>{card.description}</p></div>)}</div>}
      {path!=="projects"&&!!links.length&&<div className="directory-grid">{links.map(c=><Link key={c.path} href={urlFor(l,c.path)}>{c.label[l]} <span aria-hidden>→</span></Link>)}</div>}
      {!!otherRecords.length&&<Library title={title} locale={l} items={otherRecords.map(r=>({title:r.title,kind:title,summary:"",href:urlFor(l,pagePath(r.slug))}))}/>}
      <div className="directory-actions">
        <Link className="site-button site-button-blue" href={urlFor(l,"contact")}>{m.header.contact}</Link>
        {!links.some(c=>c.path===cta)&&<Link className="site-text-link" href={urlFor(l,cta)}>{entry(cta)?.label[l]} →</Link>}
      </div>
    </section>
  </SiteLayout>;
}
