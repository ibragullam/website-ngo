import Link from "next/link";
import {notFound} from "next/navigation";
import {connection} from "next/server";
import {cache} from "react";
import {Files,CalendarClock,ArrowRight,Download} from "lucide-react";
import {SiteLayout} from "@/components/site/site-layout";
import {MarkdownContent} from "@/components/cms/markdown-content";
import {getMessages} from "@/lib/i18n";
import {isLocale,type Locale} from "@/lib/locales";
import {demoMode} from "@/config/demo";
import {seo} from "@/lib/seo";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {prisma} from "@/lib/prisma";
import {configuration,notices} from "./data";
import {titles,standard,route,status,accepting,when,type Notice} from "./model";
import {Board,Badge,Share} from "./board";
const load=cache(async(lang:string)=>{
 await connection();if(!isLocale(lang))notFound();
 const demo=await demoMode(),now=new Date().getTime();
 const items=await notices(lang,demo,now);
 const available=new Set<string>();
 if(!demo){
 const keys=items.flatMap(n=>n.docs.map(d=>"resource:"+d.id));
 if(keys.length)for(const r of await prisma.cmsSetting.findMany({where:{organizationId:await findCmsOrganizationId(),key:{in:keys},value:{path:["visible"],equals:true}},select:{key:true}}))available.add(r.key.slice(9));
 }
 const categories=demo?standard:(await configuration(await findCmsOrganizationId())).categories;
 return {lang,demo,now,categories,items:items.map(n=>({...n,docs:n.docs.filter(d=>demo||available.has(d.id))}))}
});
function intro(lang:Locale){return {en:"Find current tenders, consulting assignments and supplier notices. Check deadlines and download the requirements before responding.",sw:"Tafuta zabuni, kazi za ushauri na matangazo ya wazabuni. Angalia muda wa mwisho na pakua nyaraka.",fr:"Consultez les appels d’offres, missions de conseil et avis aux fournisseurs. Vérifiez les échéances et téléchargez les documents."}[lang]}
function link(n:Notice){return "/"+n.locale+"/"+(n.legacy||route+"/"+n.slug)}
function file(n:Notice,id:string){return n.demo?"/api/procurement-samples/"+id:"/api/resources/"+id}
export async function procurementMeta(lang:string,slug?:string){
 const r=await load(lang),n=r.items.find(x=>!x.legacy&&x.slug===slug);
 if(slug&&!n)notFound();
 return seo(r.lang,route+(slug?"/"+slug:""),n?.seoTitle||n?.title||titles[r.lang],n?.seoDescription||n?.summary||intro(r.lang),!r.demo,!slug)
}
export async function Procurement({language,slug,category=""}:{language:string;slug?:string;category?:string}){
 const {lang,demo,now,items,categories}=await load(language);
 const n=items.find(x=>!x.legacy&&x.slug===slug);
 if(slug&&!n)notFound();
 const home="/"+lang+"/"+route;
 const cards=items.map(x=>({title:x.title,summary:x.summary,location:x.location,category:x.category,ref:x.ref,close:x.close,publish:x.publish,featured:x.featured,href:link(x),state:status(x,now),count:x.docs.length,download:x.docs.length===1?file(x,x.docs[0].id):x.docs.length?link(x)+"#documents":undefined}));
 const featured=cards.filter(x=>x.featured&&accepting(x.state)).slice(0,3);
 const options=[...new Set([...categories,...cards.map(x=>x.category)])];
 return <SiteLayout locale={lang} messages={getMessages(lang)} path={route+(slug?"/"+slug:"")} title={n?.title||titles[lang]} fallbackPath={slug?route:undefined}>
 <div className="pc site-container">
 {demo&&<strong className="pc-warning">DEMO · Fictional notices and documents. No submissions accepted.</strong>}
 {n?<><Link href={home}>← {titles[lang]}</Link><NoticeDetail n={n} now={now}/><h2>Related opportunities</h2><div className="pc-grid">{items.filter(x=>x.category===n.category&&x.id!==n.id).slice(0,3).map(x=><Link className="pc-box" key={x.id} href={link(x)}>{x.title} →</Link>)}<Link className="pc-box" href={home}>Browse all opportunities →</Link></div></>:<>
 <header className="pc-banner"><div><b><Files size={18}/> OPPORTUNITIES</b><h1>{titles[lang]}</h1><p>{intro(lang)}</p></div>
 <div className="pc-numbers">{[["Active",cards.filter(x=>accepting(x.state)).length],["Closing soon",cards.filter(x=>x.state==="Closing soon").length],["Upcoming",cards.filter(x=>x.state==="Upcoming").length]].map(([k,v])=><div key={k}><strong>{v}</strong>{k}</div>)}</div></header>
 {!!featured.length&&<section><h2>Featured opportunities</h2><div className="pc-grid">{featured.map(x=><Link className="pc-box pc-feature" key={x.href} href={x.href}><small>{x.category} · {x.ref}</small><h3>{x.title}</h3><span><CalendarClock size={16}/> {when(x.close,lang)} <ArrowRight size={18}/></span></Link>)}</div></section>}
 <Board cards={cards} categories={options} lang={lang} initial={options.includes(category)?category:""}/>
 </>}</div></SiteLayout>
}
export function NoticeDetail({n,now,preview=false}:{n:Notice;now:number;preview?:boolean}){
 const state=status(n,now),left=Date.parse(n.close)-now;
 const submit=accepting(state)&&!preview&&!n.demo;
 return <div className="pc-columns"><article className="pc-box">
 <div className="pc-row"><b className="pc-kind">{n.category}</b><Badge state={state}/></div>
 <h1>{n.title}</h1><p>{n.summary}</p>
 {n.updates.slice().reverse().map((a,i)=><div key={i} className="pc-warning"><b>{a.type} · {when(a.date,n.locale)}</b><p>{a.text}</p></div>)}
 <MarkdownContent content={n.content}/>
 {n.sections.filter(s=>s.text).map((s,i)=><section key={i}><h2>{s.label}</h2><MarkdownContent content={s.text}/></section>)}
 {n.clarification&&<><h2>Clarifications</h2><p>{n.clarification}</p></>}
 {n.instructions&&<><h2>Submission instructions</h2><p>{n.instructions}</p></>}
 {submit&&n.method==="Physical delivery"&&<p>{n.destination}</p>}
 </article><aside className="pc-box"><h2>Notice summary</h2><Badge state={state}/>
 <dl>{[["Reference",n.ref],["Category",n.category],["Location",n.location],["Published",when(n.publish,n.locale)],["Opens",when(n.open,n.locale)],["Closes",when(n.close,n.locale)],["Time left",left>0&&accepting(state)?Math.floor(left/86400000)+"d "+Math.floor(left/3600000%24)+"h "+Math.floor(left/60000%60)+"m":""],["Submission",n.method]].map(([k,v])=>v?<div key={k}><dt>{k}</dt><dd>{v}</dd></div>:null)}</dl>
 {!!n.docs.length&&<section id="documents"><h3>Documents</h3>{n.docs.map(d=><a className="pc-file" key={d.id} href={file(n,d.id)}><Download size={16}/>{d.name} · {d.group} · v{d.version}{d.size?" · "+Math.ceil(d.size/1024)+" KB":""}</a>)}</section>}
 {submit&&(n.method==="Email"||n.method==="External portal")&&<a className="pc-btn pc-primary" rel="noreferrer" href={n.method==="Email"?"mailto:"+n.destination:n.destination}>Submit proposal ↗</a>}
 {!preview&&<Share/>}</aside></div>
}
