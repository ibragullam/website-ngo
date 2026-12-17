"use client";
import {useState} from "react";
import {MapPin} from "lucide-react";
import type {Feature} from "./library";
const points=[[52,19],[86,61],[49,48],[68,59],[77,36],[26,13],[64,21],[36,40]];
export function FieldMap({projects}:{projects:Feature[]}){
  const [i,select]=useState(0);
  const project=projects[i];
  return <div className="field-map" lang="en">
    <div className="map-art" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M8 7 L21 7 26 16 35 9 40 10 62 19 65 23 75 27 77 34 86 43 83 49 90 59 86 63 87 73 93 87 78 91 70 90 56 96 49 91 45 79 35 78 26 68 18 62 17 52 10 42 13 33 6 27 10 18Z"/>
      </svg>
      {points.map(([x,y],n)=><button tabIndex={-1} key={n} title={projects[n].region} className={i===n?"selected":""} style={{left:x+"%",top:y+"%"}} onClick={()=>select(n)}><MapPin size={19}/></button>)}
    </div>
    <div><p className="proof">Demo · Tanzania · Schematic map</p>
      <div className="regions">{projects.map((p,n)=><button key={p.region} aria-pressed={i===n} onClick={()=>select(n)}>{p.region}</button>)}</div>
      <div aria-live="polite"><article key={i}><h3>{project.region}</h3><strong>{project.title}</strong><p>{project.summary}</p></article></div>
    </div>
  </div>;
}
