import {requireCmsPermission} from "@/lib/cms-auth";
import {devices,eatDay,shift,trafficFilters} from "@/features/traffic/model";
import {trafficMode,trafficReport} from "@/features/traffic/report";
import {Trend} from "./trend";
import s from "./traffic.module.css";

export const instant=false;
const url="/admin/traffic";
const number=(value:number)=>value.toLocaleString("en-US");

export default async function Traffic({searchParams}:PageProps<"/admin/traffic">){
  const staff=await requireCmsPermission("cms:settings");
  const params=new URLSearchParams();
  for(const [key,value] of Object.entries(await searchParams)){
    if(typeof value==="string")params.set(key,value);
  }
  const today=eatDay();
  const f=trafficFilters(params,today);
  if(!f)return <section className="cms-page"><h1>Website traffic</h1>
    <p>Choose dates in the last 366 days, with a public page matching the selected language.</p>
    <a href={url}>Reset filters</a></section>;
  const report=await trafficReport(staff.organizationId,f);
  const mode=trafficMode();
  const query=new URLSearchParams(f).toString();
  const stats=[
    ["Estimated visitors",number(report.visitors)],
    ["Page views",number(report.views)],
    ["Views per visitor",report.visitors?(report.views/report.visitors).toFixed(2):"—"],
    ["Distinct pages",number(report.pages.length)]
  ];
  return <div className={"cms-page "+s.report}>
    <header><div><h1>Website traffic</h1><p>{mode==="live"?"Live collection":mode==="preview"?"Test traffic only":"Collection off · Starts in production"} · Tanzania time (EAT)</p></div>
      <a className="cms-button cms-button-primary" href={"/api/admin/traffic?"+query}>Export CSV ↓</a></header>
    <section className="cms-panel" aria-label="Report filters">
      <nav aria-label="Quick dates">{[7,30,90].map(n=><a key={n} href={url+"?"+new URLSearchParams({...f,from:shift(today,1-n),to:today})}>Last {n} days</a>)}<a href={url}>Reset filters</a></nav>
      <form action={url} key={query}>
        {(["from","to"] as const).map(k=><label key={k}>{k==="from"?"From":"Through"}<input type="date" min={shift(today,-365)} max={today} name={k} defaultValue={f[k]} required/></label>)}
        <label>Language<select name="language" defaultValue={f.language}><option value="">All languages</option><option value="en">English</option><option value="sw">Kiswahili</option><option value="fr">Français</option></select></label>
        <label>Screen size<select name="device" defaultValue={f.device}><option value="">All sizes</option>{devices.map(v=><option key={v}>{v}</option>)}</select></label>
        <label>Exact page<input name="path" defaultValue={f.path} maxLength={240} placeholder="/en/contact" type="search"/></label>
        <button className="cms-button cms-button-primary">Apply filters</button>
      </form>
    </section>
    <dl>{stats.map(([title,value])=><div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}</dl>
    <section className="cms-panel">
      <h2>Daily traffic</h2>
      <p>Visitors are consenting browsers with a random ID that renews after 30 days. A returning browser counts once per ID across the selected period. Daily visitor counts can overlap.</p>
      {report.views===0&&<p role="status">No recorded views match this selection.</p>}
      <Trend data={report.daily}/>
      <details><summary>Daily figures</summary>
        <table><thead><tr><th>Date</th><th>Visitors</th><th>Views</th></tr></thead>
        <tbody>{report.daily.slice().reverse().map(d=><tr key={d.day}><th scope="row">{d.day}</th><td>{number(d.visitors)}</td><td>{number(d.views)}</td></tr>)}</tbody></table>
      </details>
    </section>
    <section className="cms-panel"><h2>Most viewed pages</h2>
      {f.path&&<a href={url+"?"+new URLSearchParams({...f,path:""})}>Clear page filter</a>}
      {report.pages.length?<table><thead><tr><th>Page</th><th>Visitors</th><th>Views</th></tr></thead>
      <tbody>{report.pages.map(p=><tr key={p.path}><th scope="row"><a href={url+"?"+new URLSearchParams({...f,path:p.path})}>{p.path}</a></th><td>{number(p.visitors)}</td><td>{number(p.views)}</td></tr>)}</tbody></table>:<p>No pages to rank yet.</p>}
    </section>
  </div>;
}
