"use client";

import {useState} from "react";
import {CircleCheck, MapPin} from "lucide-react";
import type {Locale} from "@/lib/locales";
import styles from "./project-locations.module.css";

const regions = [
  ["Arusha",385,143], ["Kilimanjaro",460,175], ["Manyara",413,220],
  ["Iringa",357,395], ["Singida",299,295], ["Dodoma",374,300], ["Simiyu",279,139],
] as const;

const copy = {
  en:["Our Locations","Regional Office Management","Hand in Hand Eastern Africa works across seven regions in Tanzania. Select a region to find it on the map.","Illustrative map"],
  sw:["Maeneo yetu","Usimamizi wa Ofisi za Mikoa","Hand in Hand Eastern Africa inafanya kazi katika mikoa saba nchini Tanzania. Chagua mkoa ili kuuona kwenye ramani.","Ramani ya mfano"],
  fr:["Nos implantations","Gestion des bureaux régionaux","Hand in Hand Eastern Africa intervient dans sept régions de Tanzanie. Sélectionnez une région pour la situer sur la carte.","Carte indicative"],
};

export function ProjectLocations({locale,hasTitle}:{locale:Locale;hasTitle:boolean}) {
  const [selected,select]=useState<string>();
  const [label,heading,description,credit]=copy[locale];
  const Heading=hasTitle?"h2":"h1";
  function toggle(name:string){select(current=>current===name?undefined:name)}
  return <section className={styles.band} aria-labelledby="regional-title">
    <div className={"site-container "+styles.layout}>
      <div className={styles.intro}>
        <p className={styles.label}>{label}</p>
        <Heading id="regional-title">{heading}</Heading>
        <p className={styles.description}>{description}</p>
      </div>
      <figure className={styles.figure}>
        <div className={styles.map}>
          {regions.map(([name,x,y])=><button type="button" key={name}
            className={styles.pin} style={{left:x/6.4+"%",top:y/6.4+"%"}}
            aria-label={name} aria-pressed={selected===name} onClick={()=>toggle(name)}>
            <MapPin aria-hidden size={32} fill="currentColor"/>
            <span aria-hidden>{name}</span>
          </button>)}
        </div>
        <figcaption>{credit} · <a href="https://www.geoboundaries.org/">geoBoundaries</a> (2015) · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a></figcaption>
      </figure>
      <div className={styles.list}>
        {regions.map(([name])=><button type="button" key={name} aria-pressed={selected===name} onClick={()=>toggle(name)}>
          <CircleCheck aria-hidden size={22}/>{name}
        </button>)}
      </div>
    </div>
  </section>;
}
