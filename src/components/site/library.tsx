"use client";
import {useRef,useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {ArrowUpRight, X, FileText, PlayCircle, Search, ChevronRight, ChevronLeft, UserRound} from "lucide-react";
import type {Locale} from "@/lib/locales";

export type Feature={kind:string;title:string;summary:string;body?:string;region?:string;date?:string;year?:string;status?:string;image?:number;alt?:string;href?:string};
export function Library({items,title,preview=false,compact=false,locale="en",initial="",story=false}:{
  items:Feature[];title:string;preview?:boolean;compact?:boolean;locale?:Locale;initial?:string;story?:boolean;
}){
  const [query,setQuery]=useState("");
  const [filters,setFilters]=useState<Record<string,string>>({});
  const [page,setPage]=useState(0);
  const [detail,setDetail]=useState<Feature>();
  const modal=useRef<HTMLDialogElement>(null);
  const labels={
    en:["Search","Category","Region","Status","Year","Previous","Next","No results","Reset","Close","Read more"],
    sw:["Tafuta","Aina","Mkoa","Hali","Mwaka","Nyuma","Mbele","Hakuna matokeo","Futa","Funga","Soma zaidi"],
    fr:["Rechercher","Catégorie","Région","Statut","Année","Précédent","Suivant","Aucun résultat","Réinitialiser","Fermer","Lire la suite"]
  }[locale];
  const keys=["kind","region","status","year"] as const;
  const filtered=items.filter(item=>keys.every(k=>!filters[k]||item[k]===filters[k])&&
    [item.title,item.summary,item.region,item.kind].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const size=compact?items.length||1:6;
  const visible=filtered.slice(page*size,(page+1)*size);
  const pages=Math.ceil(filtered.length/size);
  function photo(item:Feature){
    return item.image!==undefined?<div className="ed-photo">
      <Image src={"/demo-assets/"+item.image+".webp"} alt={item.alt||""} width={506} height={250} unoptimized/>
      {item.kind==="Video"&&<PlayCircle aria-hidden/>}
    </div>:null;
  }
  return <section className={"library"+(story?" story-grid":"")} aria-label={title} lang={preview?"en":locale}>
    {preview&&<p className="proof">Demo · Fictional {initial||"content"}{items.some(x=>x.image!==undefined)?" · AI illustrations":""}</p>}
    {!compact&&items.length>1&&<div className="ed-filters">
      <label><Search size={18}/><input aria-label={labels[0]+" · "+title} placeholder={labels[0]} type="search" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}}/></label>
      {keys.map((key,i)=>{
        const choices=Array.from(new Set(items.map(item=>item[key]).filter(Boolean)));
        return choices.length>1?<select key={key} aria-label={labels[i+1]} value={filters[key]||""} onChange={e=>{setFilters({...filters,[key]:e.target.value});setPage(0)}}>
          <option value="">{labels[i+1]}</option>{choices.map(c=><option key={c}>{c}</option>)}
        </select>:null;
      })}
      <button type="button" onClick={()=>{setFilters({});setQuery("");setPage(0)}}>{labels[8]}</button>
    </div>}
    {!visible.length&&<p role="status">{labels[7]}</p>}
    <div className="ed-grid">{visible.map(item=>{
      const label=item.region?"View project":item.kind==="Story"?"Read story":item.kind==="Program"?"Explore more":item.kind==="Photo"?"Enlarge":item.href?labels[10]:"Preview";
      const content=<>{photo(item)}
        <span className="ed-meta">{!item.image&&item.image!==0&&(item.kind.includes("Lead")||item.kind.includes("Director")||item.kind.includes("Chair")?<UserRound/>:<FileText/>)}
          {item.kind}{item.status&&<b>{item.status}</b>}{item.region&&<span>{item.region}</span>}{item.date&&<time dateTime={item.date}>{item.date}</time>}{item.year&&<span>{item.year}</span>}</span>
        <strong>{item.title}</strong><span className="ed-summary">{item.summary}</span>
        <span className="ed-more">{label}<ArrowUpRight aria-hidden size={17}/></span></>;
      return item.href?<Link key={item.href} className="ed-item" href={item.href}>{content}</Link>:
        <button type="button" key={item.kind+item.title} className="ed-item" onClick={()=>{setDetail(item);modal.current?.showModal()}}>{content}</button>;
    })}</div>
    {pages>1&&<div className="ed-pager"><button disabled={!page} onClick={()=>setPage(page-1)}><ChevronLeft/>{labels[5]}</button>
      <span aria-live="polite">{page+1} / {pages}</span><button disabled={page+1===pages} onClick={()=>setPage(page+1)}>{labels[6]}<ChevronRight/></button></div>}
    <dialog ref={modal} className="ed-modal" aria-label={detail?.title||title} onClick={e=>{if(e.target===e.currentTarget)modal.current?.close()}}>
      <article>
        <button aria-label={labels[9]} onClick={()=>modal.current?.close()}><X/></button>
        <p className="proof">Demo · Fictional preview</p>
        {detail&&<>{photo(detail)}<small>{[detail.kind,detail.region,detail.status,detail.year,detail.date].filter(Boolean).join(" · ")}</small>
          <h2>{detail.title}</h2><p>{detail.summary}</p><p>{detail.body}</p>
          {detail.year&&<p>Preview only · No official document or download.</p>}
        </>}
      </article>
    </dialog>
  </section>;
}
