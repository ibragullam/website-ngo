import type {ReactNode} from "react";
import Image from "next/image";
import Link from "next/link";
import {ArrowRight,Leaf,Landmark,Blocks,School,Sun,Globe2,Flower,BookOpen} from "lucide-react";
import type {Locale} from "@/lib/locales";
import {urlFor,entry} from "@/lib/navigation";
import {FeatureHero} from "./feature-hero";
import {Library} from "./library";
import {FieldMap} from "./field-map";
import {Metrics} from "./metrics";
import * as data from "@/data/demo";
import {demoMode} from "@/config/demo";

function Band({heading,href,label,children,tint=false}:{heading:string;href:string;label:string;children:ReactNode;tint?:boolean}){
  return <section className={"ed-band"+(tint?" tinted":"")}>
    <div className="site-container">
      <div className="ed-head"><h2>{heading}</h2><Link href={href}>{label}<ArrowRight size={18}/></Link></div>
      {children}
    </div>
  </section>;
}
function Partners(){
  return <><p className="proof">Demo · Fictional partner identities</p>
    <div className="partner-wall">{data.partners.map((p,i)=>{
      const Icon=[Leaf,Landmark,Blocks,School,Sun,Globe2,Flower,BookOpen][i];
      return <span key={p}><Icon size={30}/>{p}</span>
    })}</div></>;
}
function Organization({locale}:{locale:Locale}){
  return <section className="ed-band site-container ed-org" lang="en">
    <Image width={506} height={250} src="/demo-assets/3.webp" alt="Illustration of a group meeting under a tree" unoptimized/>
    <div><p className="kicker">Who we are · Demo</p><h2>Building opportunities. Changing lives.</h2>
      <p>Starting a business takes more than a good idea. Our example brings neighbours together to practise new skills, build savings and find customers for what they make.</p>
      <div className="inline-topics">{["mission-vision","core-values","history"].map(s=><Link key={s} href={urlFor(locale,"who-we-are/"+s)}>{entry("who-we-are/"+s)?.label[locale]}</Link>)}</div>
      <Link className="ed-more" href={urlFor(locale,"who-we-are")}>Discover our organization <ArrowRight/></Link>
    </div>
  </section>;
}
export function PreviewHome({locale,newsEnabled}:{locale:Locale;newsEnabled:boolean}){
  const url=(p:string)=>urlFor(locale,p);
  return <div lang="en">
    <FeatureHero slides={data.slideCopy[locale]} locale={locale}/>
    <div className="site-container metric-intro">
      <Metrics rows={data.metrics.slice(0,4)}/>
      <div><p className="proof">Demo · Fictional figures</p><Link href={url("impact")} className="ed-more">Explore our impact <ArrowRight size={17}/></Link></div>
    </div>
    <Organization locale={locale}/>
    <Band heading="What we do" href={url("what-we-do")} label="Programs & approach" tint>
      <Library preview locale={locale} compact title="Programs" items={data.programs.slice(0,4)}/>
    </Band>
    <Band heading="Featured projects" href={url("projects")} label="All projects">
      <Library preview locale={locale} compact title="Projects" items={data.projects.slice(0,3)}/>
    </Band>
    <Band heading="Where we work" href={url("projects/locations")} label="Explore project locations" tint><FieldMap projects={data.projects}/></Band>
    <Band heading="Stories of change" href={url("impact/success-stories")} label="More success stories">
      <Library preview locale={locale} compact story title="Stories" items={data.stories.slice(0,3)}/>
    </Band>
    {newsEnabled&&<Band heading="News & events" href={url("media/news")} label="All news & events" tint>
      <Library preview locale={locale} compact title="News" items={[data.news[0],data.events[0],data.news[1]]}/>
    </Band>}
    <Band heading="Media & resources" href={url("media")} label="Explore the library" tint>
      <Library preview locale={locale} compact title="Resources" items={[data.resources[0],data.resources[5],data.resources[11],data.gallery[9]]}/>
    </Band>
    <Band heading="Our partners" href={url("what-we-do/partnerships")} label="Explore partnerships"><Partners/></Band>
  </div>;
}

export async function PreviewSection({path,locale}:{path:string;locale:Locale}){
  if(!path||!await demoMode())return null;
  const items=()=>{
    switch(path){
      case "who-we-are/leadership-governance":return data.leadership;
      case "what-we-do":case "what-we-do/programs":case "what-we-do/our-approach":case "what-we-do/strategic-pillars":return data.programs;
      case "projects":case "projects/locations":return data.projects;
      case "projects/ongoing":case "projects/completed":return data.projects.filter(x=>x.status?.toLowerCase()===path.split("/")[1]);
      case "impact":case "impact/success-stories":return data.stories;
      case "media/news":case "media/events":return (path==="media/news"?[...data.news,...data.events]:data.events)
        .map(x=>({...x,status:x.kind==="Event"?(x.date<new Date().toISOString().slice(0,10)?"Past":"Upcoming"):undefined}))
        .sort((a,b)=>b.date.localeCompare(a.date));
      case "media/photo-gallery":return data.gallery;
      case "media/video-gallery":return data.gallery.filter(x=>x.kind==="Video");
      case "media":case "media/publications":return data.resources;
      case "media/newsletters":case "impact/annual-reports":return data.resources.filter(x=>x.kind===(path==="media/newsletters"?"Newsletter":"Report"));
      case "work-with-us":return data.opportunities;
      case "work-with-us/careers":case "work-with-us/consultancies":case "work-with-us/tenders":
        return data.opportunities.filter(x=>x.kind===({careers:"Career",consultancies:"Consultancy",tenders:"Tender"} as Record<string,string>)[path.split("/")[1]]);
    }
  };
  const list=items();
  const about=["who-we-are","who-we-are/about-us","who-we-are/mission-vision","who-we-are/core-values","who-we-are/history"].includes(path);
  const impact=path==="impact"||path==="impact/statistics";
  const projects=path==="projects"||path==="projects/locations";
  if(!list&&!about&&!impact&&!["what-we-do/partnerships","what-we-do/safeguarding"].includes(path))return null;
  return <section className="ed-band preview-section" lang="en"><div className="site-container ed-panel">
    {(!list||impact||path==="who-we-are/leadership-governance"||path==="what-we-do")&&<p className="proof">Demo · Fictional examples · Preview only</p>}
    {about&&<><h2>Building opportunities together</h2>
      <div className="ed-steps">{[["Mission","Help local producers build viable businesses."],["Vision","Communities where everyone can earn a living on their own terms."],["Values","Listen first, share decisions and account for every contribution."]].map(([t,s])=><div key={t}><h3>{t}</h3><p>{s}</p></div>)}</div>
      <ol className="timeline"><li>2016 · Neighbours form a savings circle</li><li>2020 · Mentors open a practice workshop</li><li>2025 · Producers organize a shared market day</li></ol></>}
    {path==="who-we-are/leadership-governance"&&<p>An independent board reviews the director’s plans. Program, finance, learning and partnership leads report to the director.</p>}
    {path==="what-we-do/partnerships"&&<><h2>Working together</h2><p>Examples include hosting a workshop, mentoring a new business or supporting research.</p><Partners/></>}
    {path==="what-we-do/safeguarding"&&<p>Reporting channel placeholder · No reports can be filed here. Do not enter personal details.</p>}
    {path==="what-we-do"&&<ol className="timeline"><li>01 · Listen to producers</li><li>02 · Test ideas together</li><li>03 · Track outcomes</li></ol>}
    {impact&&<><Metrics rows={data.metrics} charts/>
      <h3>Projects by stage · sample portfolio</h3>{["Ongoing","Completed"].map(status=>{
        const count=data.projects.filter(p=>p.status===status).length;
        return <label key={status}>{status} · {count} / {data.projects.length}<progress value={count} max={data.projects.length}/></label>
      })}</>}
    {path==="projects/locations"&&<FieldMap projects={data.projects}/>}
    {list&&<Library preview locale={locale} items={list} title={entry(path)?.label[locale]||path}/>}
    {projects&&path!=="projects/locations"&&<FieldMap projects={data.projects}/>}
  </div></section>;
}
