import {Impact} from "@/features/impact/section";
import {impactData} from "@/features/impact/data";
import {Fragment} from "react";
import {Blocks} from "@/components/cms/blocks";
import type {Block} from "@/features/cms/blocks";
import type {Locale} from "@/lib/locales";
import {partnerData} from "./data";
import {copy,type Options} from "./model";
import {Directory,Showcase} from "./showcase";
import {getPublicCmsSettings} from "@/lib/cms-public";
import {telephone} from "@/features/contact/model";
import {ArrowRight,Mail,Phone} from "lucide-react";
import Link from "next/link";

export async function HomePartners({l,position}:{l:Locale;position?:Options["position"]}){
 const {live,published}=await partnerData(l);
 if(position&&live.position!==position)return null;
 return <Showcase l={l} o={live} items={published}/>;
}
export async function PartnerDirectory({l}:{l:Locale}){
 const [{published},{contact}]=await Promise.all([partnerData(l),getPublicCmsSettings()]);
 const t=copy[l];
 return <>
  {!!published.length&&<Directory items={published} l={l}/>}
  <section className="ally-invite"><div className="site-container">
    <div><h2>{t.invite}</h2><p>{t.why}</p></div>
    <div><Link href={"/"+l+"/contact?subject=partnership"}>{t.join}<ArrowRight size={19}/></Link>
    <a href={"mailto:"+contact.email}><Mail size={17}/>{contact.email}</a>
    <a href={telephone(contact.phone)}><Phone size={17}/>{contact.phone}</a></div>
  </div></section>
 </>;
}

export async function PartnerBlocks({items,l}:{items:Block[];l:Locale}){
 const {live}=await partnerData(l);
 const target={"Before news":"News","Before highlights":"Projects","Before contact":"Call to action","Before team":"Team"}[live.position];
 let i=items.findIndex(b=>!b.hidden&&b.kind==="Partners");
 if(i<0)i=items.findIndex(b=>!b.hidden&&b.kind===target);
 if(i<0)i=items.length;
 const {layout}=await impactData();
 const slot=layout.position==="After hero"?items.findIndex(b=>!b.hidden&&b.kind==="Hero")+1:items.findIndex(b=>!b.hidden&&b.kind===(layout.position==="Before news"?"News":"Call to action"));
 const j=slot<0?items.length:slot;
 const cuts=[...new Set([0,i,j,items.length])].sort((a,b)=>a-b);
 return <>{cuts.map((n,k)=><Fragment key={n}>{n===j&&<Impact l={l}/>}{n===i&&<HomePartners l={l}/>}{n<items.length&&<Blocks items={items.slice(n,cuts[k+1])}/>}</Fragment>)}</>;
}
