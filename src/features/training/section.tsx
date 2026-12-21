import Link from "next/link";
import Image from "next/image";
import {ArrowRight,ArrowUpRight,PiggyBank,Waypoints,BriefcaseBusiness,ChartPie,Presentation,TrendingUp,UsersRound,Store} from "lucide-react";
import type {Locale} from "@/lib/locales";
import {trainingData} from "./data";
import {Reveal} from "./reveal";

const symbols={Savings:PiggyBank,Chain:Waypoints,Enterprise:BriefcaseBusiness,Finance:ChartPie,Training:Presentation,Growth:TrendingUp,Community:UsersRound,Market:Store};
const copy={
 en:["Our Training Modules","Building Skills. Creating Opportunities.","Members learn how to save, find buyers, grow a business and manage its finances.","Explore module","Close module","Partner With Us"],
 sw:["Moduli Zetu za Mafunzo","Kujenga Ujuzi. Kuleta Fursa.","Wanachama hujifunza kuweka akiba, kupata wanunuzi, kukuza biashara na kusimamia fedha.","Chunguza moduli","Funga moduli","Shirikiana nasi"],
 fr:["Nos modules de formation","Développer les compétences. Créer des opportunités.","Les membres apprennent à épargner, à trouver des acheteurs, à développer leur entreprise et à gérer leurs finances.","Découvrir le module","Fermer le module","Devenir partenaire"]
};

export async function Training({l}:{l:Locale}){
 const {live}=await trainingData();
 const [label,title,intro,more,less,partner]=copy[l];
 if(!live.length)return null;
 return <section className="training" id="training-modules" aria-labelledby="training-title">
  <div className="site-container">
   <header><h2 id="training-title">{label}</h2><p>{title}</p><div>{intro}</div></header>
   <Reveal>{live.map((m,i)=>{
     const Icon=symbols[m.icon],text=m[l];
     return <article key={m.id} className="lesson" id={"module-"+m.id}>
      <div className="lesson-picture">
       <Image src={m.photo} alt={text.alt} fill unoptimized/>
       <span aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
      </div>
      <div className="lesson-body">
       <div className="lesson-symbol"><Icon aria-hidden size={26} strokeWidth={1.8}/></div>
       <h3>{text.title}</h3>
       <p>{text.summary}</p>
       <details>
        <summary><span>{more}</span><span>{less}</span><span className="sr-only"> · {text.title}</span><ArrowRight size={19} aria-hidden/></summary>
        <p>{text.detail}</p>
       </details>
      </div>
     </article>
   })}</Reveal>
   <Link href={"/"+l+"/contact?subject=partnership#enquiry"} className="training-cta">{partner}<ArrowUpRight aria-hidden size={19}/></Link>
  </div>
 </section>
}
