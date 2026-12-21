import {z} from "zod";
import type {Locale} from "@/lib/locales";

export const subjects={
 en:["General Enquiry","Programs & Projects","Partnership Opportunity","Careers","Procurement & Consultancies","Media & Publications","Donations","Other"],
 sw:["Swali la jumla","Programu na miradi","Ushirikiano","Ajira","Zabuni na ushauri","Habari na machapisho","Michango","Nyingine"],
 fr:["Demande générale","Programmes et projets","Partenariat","Carrières","Marchés et conseil","Médias et publications","Dons","Autre"]
};
export function subjectLabel(s:string,l:Locale){return subjects[l][subjects.en.indexOf(s)]||s}
export const toggles={
 showPhone:"Telephone in utility bar",showEmail:"Email in utility bar",showCity:"Office in utility bar",
 home:"Homepage contact preview",map:"Office map section",footer:"Footer contact details",
 form:"Accept messages in the private inbox",notify:"Create an internal notification for the default assignee"
};
export const fields={
 organization:"Organization name",building:"Office building",block:"Building block",floor:"Floor",
 postal:"Postal address",city:"City",country:"Country",phone:"Primary telephone",email:"Primary email",
 directions:"Google Maps directions URL",embed:"Verified Google Maps embed URL (optional)",latitude:"Verified latitude (optional)",longitude:"Verified longitude (optional)",
 en:"Confirmation note · English",sw:"Confirmation note · Kiswahili",fr:"Confirmation note · French"
};
export const defaults={
 organization:"Hand in Hand Eastern Africa Tanzania",building:"AICC",block:"Serengeti Block",floor:"7th Floor",
 postal:"P.O. Box 7152",city:"Arusha",country:"Tanzania",phone:"+255 743 720 805",email:"info@handinhandea.or.tz",
 directions:"https://maps.app.goo.gl/jSLDfdvdqPzLdkAJA",embed:"",latitude:"",longitude:"",
 showPhone:true,showEmail:true,showCity:true,home:true,map:true,footer:true,form:true,notify:false,
 en:"",sw:"",fr:"",categories:subjects.en
};
export type Contact=typeof defaults;
export const telephone=(value:string)=>"tel:"+value.replace(/[^+0-9]/g,"");
export const location=(c:Contact)=>c.city+", "+c.country;
export const street=(c:Contact)=>[c.building,c.block,c.floor].join(", ");
export function mapsUrl(value:string,embed=false){
 try{
  const u=new URL(value);
  if(u.protocol!=="https:"||u.username||u.password||u.port||u.hash)return false;
  if(embed)return u.hostname==="www.google.com"&&u.pathname==="/maps/embed"&&!!u.searchParams.get("pb")?.startsWith("!")&&[...u.searchParams.keys()].length===1;
  return u.hostname==="maps.app.goo.gl"?/^\/[a-z0-9]+$/i.test(u.pathname):["www.google.com","google.com"].includes(u.hostname)&&/^\/maps\/(place|dir|search)\//.test(u.pathname);
 }catch{return false}
}
const text=z.string().trim().min(1).max(120);
const coord=(max:number)=>z.string().trim().max(18).refine(s=>!s||(/^-?\d+(\.\d+)?$/.test(s)&&Math.abs(Number(s))<=max),"Check the coordinate");
const note=z.string().trim().max(240);
export const phoneSchema=z.string().trim().regex(/^\+[\d ()-]{7,29}$/,"Use an international number starting with +").refine(s=>/^\+[1-9]\d{6,14}$/.test(telephone(s).slice(4)),"Enter 7 to 15 digits");
export const contactSchema=z.object({
 organization:text,building:text,block:text,floor:text,postal:text,city:text,country:text,phone:phoneSchema,email:z.email().max(254),
 directions:z.string().trim().max(1000).refine(s=>mapsUrl(s),"Enter a valid Google Maps link"),
 embed:z.string().trim().max(4096).refine(s=>!s||mapsUrl(s,true),"Use only the src URL from Google Maps Share → Embed a map"),
 latitude:coord(90),longitude:coord(180),showPhone:z.boolean(),showEmail:z.boolean(),showCity:z.boolean(),home:z.boolean(),map:z.boolean(),footer:z.boolean(),form:z.boolean(),notify:z.boolean(),
 en:note,sw:note,fr:note,categories:z.array(z.string().trim().min(1).max(80)).min(1).max(24)
}).refine(c=>!!c.latitude===!!c.longitude,"Enter both coordinates or leave both blank");
export const enquiry=z.object({
 name:text,email:z.string().trim().email().max(254).toLowerCase(),phone:z.string().trim().regex(/^(?:\+?[0-9 ()-]{6,30})?$/).refine(v=>!v||/^\d{6,15}$/.test(v.replace(/\D/g,""))),
 company:z.string().trim().max(150),category:z.string().trim().min(1).max(80),message:z.string().trim().min(10).max(3000),
 consent:z.literal("on"),website:z.literal(""),locale:z.enum(["en","sw","fr"])
});
export const states=["Unread","Pending","Resolved"] as const;
export type Letter=Omit<z.infer<typeof enquiry>,"website"|"consent"> & {received:string;status:typeof states[number];owner:string;notes:{by:string;at:string;text:string}[]};
