import {ftf,funders} from "./ftf";
import {inua} from "./inua";
import Link from "next/link";
import type {Locale} from "@/lib/locales";
import {projects} from "@/lib/project-directory";
import {PageHero} from "./page-hero";
import {UsersRound,BriefcaseBusiness,Store,MapPin,CalendarDays} from "lucide-react";

export const overview={
 en:"The project aims to raise incomes and improve gender equality and inclusion in Singida and Dodoma.",
 sw:"Mradi unalenga kuongeza kipato na kuimarisha usawa wa kijinsia na ujumuishi katika mikoa ya Singida na Dodoma.",
 fr:"Le projet vise à augmenter les revenus et à renforcer l’égalité de genre et l’inclusion à Singida et Dodoma."
};
const copy={
 en:["Our Projects","About the Project","15 August 2023 – August 2028","The project aims to help entrepreneurs start businesses and create jobs. Women make up 80% of the entrepreneurs the project aims to reach.","Through gender equality training for men and guided community discussions, the project explores how men can support women’s economic and social well-being over the long term.","Project targets","Entrepreneurs","Businesses to establish","Jobs to create","Ask about this project"],
 sw:["Miradi Yetu","Kuhusu mradi","15 Agosti 2023 – Agosti 2028","Mradi unalenga kuwasaidia wajasiriamali kuanzisha biashara na kuunda ajira. Wanawake ni asilimia 80 ya wajasiriamali wanaolengwa.","Kupitia mafunzo ya usawa wa kijinsia kwa wanaume na mijadala ya jamii inayoongozwa na wawezeshaji, mradi unachunguza jinsi wanaume wanavyoweza kuchangia ustawi wa wanawake kiuchumi na kijamii kwa muda mrefu.","Malengo ya mradi","Wajasiriamali","Biashara zitakazoanzishwa","Ajira zitakazoundwa","Uliza kuhusu mradi huu"],
 fr:["Nos projets","À propos du projet","15 août 2023 – août 2028","Le projet vise à aider les entrepreneurs à créer des entreprises et des emplois. Les femmes représentent 80 % des entrepreneurs ciblés.","Des formations sur l’égalité de genre destinées aux hommes et des dialogues communautaires animés permettent d’explorer comment les hommes peuvent soutenir durablement le bien-être économique et social des femmes.","Objectifs du projet","Entrepreneurs","Entreprises à créer","Emplois à créer","Poser une question"]
};

export function ProjectProfile({l,id}:{l:Locale;id:string}){
 const t=copy[l];
 const field=id==="ftf"?ftf[l]:null;
 const info=field??(id==="inua-hilt-iv"?inua[l]:null);
 const targets=field?["2,700","1,890","2,475"]:info?["12,500","8,750","11,376"]:["19,500","13,650","23,400"];
 return <>
  <PageHero title={projects.find(p=>p.id===id)!.title} eyebrow={t[0]} description={info?.overview??overview[l]}/>
  <article className="site-container directory gunvor-profile">
   <div className="gunvor-meta"><span><MapPin size={19} aria-hidden/>{field?.location??(info?"Singida · Manyara":"Singida · Dodoma")}</span><span><CalendarDays size={19} aria-hidden/>{info?.dates??t[2]}</span></div>
   <h2>{t[1]}</h2>
   <p>{info?.goal??t[3]}</p><p>{info?.approach??t[4]}</p>
   <h2>{t[5]}</h2>
   <ul>{[UsersRound,Store,BriefcaseBusiness].map((Icon,i)=><li key={i}><Icon aria-hidden/><strong>{targets[i]}</strong>{field?.labels[i]??t[6+i]}</li>)}</ul>
   {field&&<><h2>{field.funding}</h2><p>{funders}</p></>}
   <div className="directory-actions"><Link className="site-button site-button-blue" href={"/"+l+"/contact?project="+id+"#enquiry"}>{t[9]}</Link><Link className="site-text-link" href={"/"+l+"/projects#"+id}>{t[0]}</Link></div>
  </article>
 </>;
}
