import {z} from "zod";
import {safeLink} from "@/features/cms/blocks";
import type {Locale} from "@/lib/locales";

export const copy={
 en:{title:"Partnerships",tag:"Our Partners",heading:"Stronger Through Collaboration",intro:"Working together to create sustainable opportunities, empower communities and drive lasting impact.",explore:"Explore Our Partnerships",invite:"Together, We Can Create Lasting Change.",why:"We welcome opportunities to collaborate with organizations that share our commitment to sustainable development and community empowerment.",join:"Become a Partner",all:"All partners",pause:"Pause",play:"Resume",web:"Official website",more:"Partnership details",active:"Active",past:"Historical",areas:["Financial Services","Agriculture","Social Development"]},
 sw:{title:"Ushirikiano",tag:"Washirika wetu",heading:"Tuna nguvu zaidi kwa kushirikiana",intro:"Tunashirikiana kuleta fursa endelevu, kuwezesha jamii na kufanya mabadiliko ya kudumu.",explore:"Gundua ushirikiano wetu",invite:"Pamoja tunaweza kuleta mabadiliko ya kudumu.",why:"Tunakaribisha mashirika yanayoshiriki dhamira yetu ya maendeleo endelevu na uwezeshaji wa jamii.",join:"Shirikiana nasi",all:"Washirika wote",pause:"Sitisha",play:"Endelea",web:"Tovuti rasmi",more:"Maelezo ya ushirikiano",active:"Ushirikiano wa sasa",past:"Ushirikiano wa zamani",areas:["Huduma za kifedha","Kilimo","Maendeleo ya jamii"]},
 fr:{title:"Partenariats",tag:"Nos partenaires",heading:"Plus forts ensemble",intro:"Ensemble, nous créons des perspectives durables et renforçons les communautés pour un changement pérenne.",explore:"Découvrir nos partenariats",invite:"Ensemble, créons un changement durable.",why:"Nous souhaitons collaborer avec les organisations qui partagent notre engagement pour le développement durable et l’autonomie des communautés.",join:"Devenir partenaire",all:"Tous les partenaires",pause:"Pause",play:"Reprendre",web:"Site officiel",more:"Détails du partenariat",active:"En cours",past:"Passé",areas:["Services financiers","Agriculture","Développement social"]}
};
export const builtins=[
 ["inherit-your-rights","Inherit Your Rights","inherit-your-rights.jpeg",2],
 ["visionfund-tanzania","VisionFund Tanzania","visionfund-tanzania.png",0],
 ["crdb-bank","CRDB Bank","crdb-bank.png",0],
 ["taha","Tanzania Horticultural Association — TAHA","taha.jpg",1],
 ["silverlands-tanzania","Silverlands Tanzania","silverlands-tanzania.jpg",1],
 ["seed-co","Seed Co","seed-co.jpg",1]
] as const;
export const seed=builtins.map(([id,name,file,index],i)=>({id,name,logo:"/images/partners/"+file,category:copy.en.areas[index],order:i+1}));
export const categoryLabel=(s:string,l:Locale)=>copy[l].areas[copy.en.areas.indexOf(s)]||s;
const text=z.string().trim().min(1).max(140);
const date=z.union([z.literal(""),z.iso.date()]);
export const partnerSchema=z.object({
 id:z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(90),name:text,alt:text,category:text,
 logo:z.string().refine(v=>seed.some(x=>x.logo===v)||/^\/uploads\/cms\/[a-zA-Z0-9_-]+\.(png|webp|jpg|jpeg)$/.test(v)),
 short:z.string().trim().max(320),detail:z.string().trim().max(5000),
 website:z.string().trim().max(400).refine(v=>!v||(v.startsWith("https://")&&safeLink(v)),"Use a verified HTTPS website"),
 start:date,end:date,relationship:z.enum(["","active","past"]),featured:z.boolean(),order:z.coerce.number().int().min(0).max(9999)
}).refine(p=>!p.start||!p.end||p.start<=p.end,"End date precedes start date");
export type Partner=z.infer<typeof partnerSchema>;
export type RecordData={live:Partner|null;draft:Partner;status:"Published"|"Draft"|"Archived"|"Unpublished"};
export const settingsSchema=z.object({
 enabled:z.boolean(),tag:text,heading:text,intro:z.string().trim().min(1).max(500),cta:text,
 href:z.string().trim().max(400).refine(v=>safeLink(v)&&!v.startsWith("/api/"),"Use a public localized path or HTTPS URL"),
 layout:z.enum(["Carousel","Grid","Cards","Strip"]),tone:z.enum(["White","Tint","Navy"]),direction:z.enum(["Left","Right"]),
 animate:z.boolean(),speed:z.coerce.number().int().min(20).max(70),gap:z.coerce.number().int().min(12).max(48),
 position:z.enum(["Before highlights","Before news","Before team","Before contact"]),
 selected:z.array(z.string().max(90)).max(200)
});
export type Options=z.infer<typeof settingsSchema>;
export function defaults(l:Locale):Options{
 const t=copy[l];
 return {enabled:true,tag:t.tag,heading:t.heading,intro:t.intro,cta:t.explore,href:"/"+l+"/what-we-do/partnerships",layout:"Carousel",tone:"White",direction:"Left",animate:true,speed:42,gap:26,position:"Before contact",selected:[]};
}
