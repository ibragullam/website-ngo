export const devices = ["Mobile", "Tablet", "Desktop"] as const;
export const languages = ["en", "sw", "fr"] as const;
export const dayMs = 86400000;

export function eatDay(now = new Date()) {
  // East Africa Time is UTC+3 year-round.
  return new Date(now.getTime()+10800000).toISOString().slice(0,10);
}
export function shift(day:string, days:number) {
  return new Date(Date.parse(day)+days*dayMs).toISOString().slice(0,10);
}
export function publicPath(path:string) {
  return path.length <= 240 && /^\/(en|sw|fr)(?:\/[a-z0-9_-]+)*$/.test(path) &&
    !/\/(?:admin|staff-hub|dashboard|login|account|apply|auth|reset-password)(?:\/|$)/.test(path);
}
export function deviceFor(width:number) {
  return width<768 ? "Mobile" : width<1024 ? "Tablet" : "Desktop";
}
export function trafficFilters(params:URLSearchParams,today=eatDay()) {
  const from=params.get("from") || shift(today,-29);
  const to=params.get("to") || today;
  const language=params.get("language") || "";
  const device=params.get("device") || "";
  const path=params.get("path")?.trim() || "";
  const valid=(s:string)=>/^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s)) && shift(s,0)===s;
  if(!valid(from)||!valid(to)||to>today||from>to||from<shift(today,-365))return null;
  if(language&&!languages.some(v=>v===language))return null;
  if(device&&!devices.some(v=>v===device))return null;
  if(path&&(!publicPath(path)||(language&&path.slice(1,3)!==language)))return null;
  return {from,to,language,device,path};
}
export type Filters = NonNullable<ReturnType<typeof trafficFilters>>;
export type Counts = {visitors:number;views:number};
export type Point = Counts & {day:string};
export type Page = Counts & {path:string};

export function fillDays(filters:Filters, counts:Map<string,Counts>):Point[] {
  const points:Point[]=[];
  for(let day=filters.from; day<=filters.to; day=shift(day,1)){
    points.push({day,...(counts.get(day) ?? {visitors:0,views:0})});
  }
  return points;
}

export function reportCsv(filters:Filters,report:Counts & {daily:Point[];pages:Page[]}) {
  const rows = [
    ["Group","Date (EAT) or page","Estimated visitors","Page views","From","To","Language","Screen size","Page filter"],
    ["Total","All matching pages",report.visitors,report.views],
    ...report.daily.map(d=>["Day",d.day,d.visitors,d.views]),
    ...report.pages.map(p=>["Page",p.path,p.visitors,p.views]),
  ];
  return rows.map((row,i)=>(i?[...row,filters.from,filters.to,filters.language||"All",filters.device||"All",filters.path||"All"]:row)
    .map(cell=>'"'+String(cell).replaceAll('"','""')+'"').join(",")).join("\r\n")+"\r\n";
}
