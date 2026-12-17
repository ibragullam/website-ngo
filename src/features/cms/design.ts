import {headerMenus} from "@/lib/navigation";
import {z} from "zod";
import {safeLink,parse,asset} from "./blocks";
import type {Locale} from "@/lib/locales";
export const theme=z.object({
 icon:z.union([z.literal(""),z.string().regex(asset)]).default(""),cards:z.enum(["Outline","Soft","Flat"]).default("Outline"),
 primary:z.enum(["#005981","#126242","#553584","#8c3923"]),accent:z.enum(["#bbed66","#ffdc73","#a8ddff"]),font:z.enum(["inherit","Georgia, serif","system-ui"]),body:z.enum(["inherit","system-ui","Georgia, serif"]),radius:z.enum(["4px","14px","32px"]),palette:z.enum(["Default","Sand","Mist"]),utility:z.boolean(),language:z.boolean(),toggle:z.boolean(),description:z.string().max(500),copyright:z.string().max(180),
 links:z.array(z.object({group:z.string().refine(s=>headerMenus.some(m=>m.id===s)),label:z.string().trim().min(1).max(55),path:z.string().max(350).refine(s=>safeLink(s)&&!s.includes("/staff-hub")),enabled:z.boolean()})).max(48),
 content:z.string().max(80000).refine(s=>!s||!!parse(s)),custom:z.boolean()
});
export type Design=z.infer<typeof theme>;
export function defaults(lang:Locale):Design{return {cards:"Outline",icon:"",primary:"#005981",accent:"#bbed66",font:"inherit",body:"inherit",radius:"14px",palette:"Default",utility:true,language:true,toggle:true,description:"",copyright:"",custom:false,content:"",links:headerMenus.flatMap(g=>g.links.map(l=>({group:g.id,path:"/"+lang+"/"+l.path,label:l.label[lang],enabled:true})))}}
export function menus(d:Design|undefined,lang:Locale){
 if(!d)return headerMenus;
 return headerMenus.map(g=>g.id==="opportunities"?g:({...g,links:d.links.filter(l=>l.group===g.id&&l.enabled).map(l=>({label:{en:l.label,sw:l.label,fr:l.label},path:l.path.startsWith("/"+lang+"/")?l.path.slice(4):l.path}))}))
}
export const destination=(lang:Locale,path:string)=>path.startsWith("https://")||path.startsWith("/")?path:"/"+lang+"/"+path;
export function tokens(d?:Design){return d?{"--studio-primary":d.primary,"--studio-radius":d.radius,"--studio-accent":d.accent,"--studio-font":d.font,"--studio-body":d.body} as React.CSSProperties:undefined}
