import {Training} from "@/features/training/section";
import Image from "next/image";
import Link from "next/link";
import {ArrowRight,UsersRound,Presentation,PackageCheck,Store} from "lucide-react";
import type {Locale} from "@/lib/locales";
import {entry,urlFor} from "@/lib/navigation";

const steps=[UsersRound,Presentation,PackageCheck,Store];
const photos=["quarter-one-2026/photo-5-2","quarter-one-2026/photo-1-1"];
const translations={
 en:{
  eyebrow:"Enterprise development",
  intro:"Small-scale farmers and entrepreneurs need more than a good product to earn a steady income. Hand in Hand Eastern Africa Tanzania helps them build skills, access finance and reach buyers.",
  body:"Our four connected steps help people start and grow businesses that create jobs in their communities.",
  labels:["Self-help groups","Training, savings & credit","Value addition","Market access"],
  outcomes:["Job creation","Enterprise creation"],
  details:["Farmers and entrepreneurs form groups to share experience, save together and support one another.","Members learn to track costs, plan their business and decide when to use savings or apply for credit.","Processing, packaging and quality improvements help producers earn more from what they grow or make.","Entrepreneurs meet potential buyers at exhibitions and market forums, where they can discuss prices and build lasting relationships."],
  cta:"Explore our approach",more:"How the four steps work"
 },
 sw:{
  eyebrow:"Maendeleo ya biashara",
  intro:"Wakulima wadogo na wajasiriamali wanahitaji zaidi ya bidhaa nzuri ili kupata kipato cha uhakika. Hand in Hand Eastern Africa Tanzania huwasaidia kujenga ujuzi, kupata fedha na kuwafikia wanunuzi.",
  body:"Hatua zetu nne zinazohusiana huwasaidia watu kuanzisha na kukuza biashara zinazotoa ajira katika jamii zao.",
  labels:["Vikundi vya kujisaidia","Mafunzo, akiba na mikopo","Kuongeza thamani","Upatikanaji wa masoko"],
  outcomes:["Kutengeneza ajira","Kuanzisha biashara"],
  details:["Wakulima na wajasiriamali huunda vikundi vya kubadilishana uzoefu, kuweka akiba na kusaidiana.","Wanachama hujifunza kufuatilia gharama, kupanga biashara na kuamua wakati wa kutumia akiba au kuomba mkopo.","Usindikaji, ufungashaji na kuboresha ubora husaidia wazalishaji kupata mapato zaidi kutokana na bidhaa zao.","Wajasiriamali hukutana na wanunuzi kwenye maonesho na mikutano ya masoko ili kujadili bei na kujenga uhusiano wa kudumu."],
  cta:"Chunguza mbinu yetu",more:"Jinsi hatua nne zinavyofanya kazi"
 },
 fr:{
  eyebrow:"Développement des entreprises",
  intro:"Un bon produit ne suffit pas pour assurer un revenu stable. Hand in Hand Eastern Africa Tanzania aide les petits exploitants et les entrepreneurs à développer leurs compétences, à accéder au financement et à trouver des acheteurs.",
  body:"Nos quatre étapes complémentaires favorisent la création et la croissance des entreprises qui emploient des personnes dans leur communauté.",
  labels:["Groupes d’entraide","Formation, épargne et crédit","Valeur ajoutée","Accès aux marchés"],
  outcomes:["Création d’emplois","Création d’entreprises"],
  details:["Les agriculteurs et les entrepreneurs se regroupent pour partager leurs expériences, épargner ensemble et s’entraider.","Les membres apprennent à suivre leurs coûts, à planifier leur activité et à choisir entre épargne et crédit.","La transformation, le conditionnement et la qualité des produits permettent aux producteurs de mieux valoriser leur travail.","Les foires et les rencontres commerciales permettent de trouver des acheteurs, de négocier les prix et de nouer des relations durables."],
  cta:"Découvrir notre approche",more:"Les quatre étapes en pratique"
 }
};

export function Approach({locale,home=false,hasTitle=false}:{locale:Locale;home?:boolean;hasTitle?:boolean}){
 const t=translations[locale],path="what-we-do/our-approach";
 const Heading=home||hasTitle?"h2":"h1";
 return <><section className="enterprise" aria-labelledby="enterprise-title">
  <div className="site-container enterprise-grid">
   <div className="enterprise-intro">
    <p className="enterprise-tag">{t.eyebrow}</p>
    <Heading id="enterprise-title">{entry(path)!.label[locale]}</Heading>
    <p>{t.intro}</p><p>{t.body}</p>
    <Link className="site-button site-button-blue" href={home?urlFor(locale,path):"#four-steps"}>{home?t.cta:t.more}<ArrowRight size={18} aria-hidden/></Link>
   </div>
   <div className="enterprise-model">
    <svg viewBox="0 0 680 454" aria-hidden="true">
     <path d="M68 295 Q182 165 405 157 Q476 157 523 101 M406 157 Q469 160 503 278" stroke="currentColor" strokeWidth="17" strokeLinecap="round" fill="none"/>
     <path d="M494 92L539 80L527 125ZM477 274L513 300L520 255Z" fill="currentColor"/>
    </svg>
    <ol>{steps.map((Icon,i)=><li key={i}>
     <Link href={(home?urlFor(locale,path):"")+"#step-"+(i+1)}><span><Icon aria-hidden strokeWidth={1.9}/></span><strong>{t.labels[i]}</strong></Link>
    </li>)}</ol>
    <div className="enterprise-results">{photos.map((photo,i)=><figure key={photo}>
     <Image src={"/newsletters/"+photo+".webp"} unoptimized width={360} height={360} alt=""/>
     <figcaption>{t.outcomes[i]}</figcaption>
    </figure>)}</div>
   </div>
  </div>
  {!home&&<div className="site-container enterprise-details" id="four-steps">
   <h2>{t.more}</h2>
   <ol>{steps.map((Icon,i)=><li key={i} id={"step-"+(i+1)}>
    <span><Icon aria-hidden/> 0{i+1}</span><h3>{t.labels[i]}</h3><p>{t.details[i]}</p>
   </li>)}</ol>
   <Link className="ed-more" href={urlFor(locale,"what-we-do/programs")}>{entry("what-we-do/programs")!.label[locale]} <ArrowRight size={18}/></Link>
  </div>}
 </section><Training l={locale}/></>
}
