"use client";
import {useState} from "react";
import Link from "next/link";
import Image from "next/image";
import {ArrowRight,ArrowLeft} from "lucide-react";
import type {Locale} from "@/lib/locales";
import {urlFor} from "@/lib/navigation";

export function FeatureHero({slides,locale}:{slides:readonly (readonly [string,string,string,number])[];locale:Locale}){
  const [index,change]=useState(0);
  const [top,bottom,copy,image]=slides[index];
  const [label,eyebrow,work,action,prev,next,note]={
    en:["Illustrative slideshow","Building a better tomorrow","Explore our work","Make a difference","Previous slide","Next slide","Demo · AI illustration"],
    sw:["Picha za mfano","Tujenge kesho bora","Kazi yetu","Leta mabadiliko","Iliyopita","Inayofuata","Mfano · Picha ya AI"],
    fr:["Diaporama","Construire demain","Nos actions","Agir avec nous","Précédent","Suivant","Démo · Image IA"]
  }[locale];
  return <section className="cover" lang={locale} aria-label={label}>
    <picture key={image}>
      {image===1672&&<source media="(max-width: 650px)" srcSet="/demo-assets/900.webp"/>}
      <Image src={"/demo-assets/"+image+".webp"} fill unoptimized fetchPriority="high" loading="eager"
        alt={["An entrepreneur with a basket of tomatoes","Women choosing fabric","A grower tending seedlings"][index]}/>
    </picture>
    <div className="site-container cover-inner">
      <div aria-live="polite" key={index}>
        <p className="kicker">{eyebrow}</p>
        <h1>{top} <em>{bottom}</em></h1>
        <p className="standfirst">{copy}</p>
      </div>
      <div className="cover-actions">
        <Link href={urlFor(locale,"what-we-do")}>{work} <ArrowRight size={19}/></Link>
        <Link href={urlFor(locale,"donate")}>{action}</Link>
      </div>
      <div className="cover-controls">
        <button aria-label={prev} onClick={()=>change((index+slides.length-1)%slides.length)}><ArrowLeft/></button>
        <span>0{index+1} / 0{slides.length}</span>
        <button aria-label={next} onClick={()=>change((index+1)%slides.length)}><ArrowRight/></button>
        <small>{note}</small>
      </div>
    </div>
  </section>;
}
