import {street,telephone,type Contact} from "@/features/contact/model";
import "server-only";
import type {Metadata} from "next";
import Link from "next/link";
import {ORGANIZATION_NAME as name} from "./branding";
import {locales,type Locale} from "./locales";
import {entry,urlFor} from "./navigation";

export function origin(){
  const url=new URL(process.env.SITE_URL || process.env.AUTH_URL || "http://localhost:3000");
  if(!["https:","http:"].includes(url.protocol))throw Error("Invalid public origin");
  return url.origin;
}
export function seo(locale:Locale,path:string,title:string,description:string,index=true,translated=true,image?:string):Metadata{
  const canonical=origin()+urlFor(locale,path);
  const languages=translated?Object.fromEntries([...locales.map(l=>[l,origin()+urlFor(l,path)]),["x-default",origin()+urlFor("en",path)]]):undefined;
  const images=[origin()+(image||"/hand-in-hand-east-africa-logo.png")];
  return {title,description,alternates:{canonical,languages},robots:index?undefined:{index:false,follow:true},
    openGraph:{title,description,url:canonical,siteName:name,locale,type:path.startsWith("media/news/")?"article":"website",images},
    twitter:{card:image?"summary_large_image":"summary",title,description,images}};
}
export function JsonLd({value}:{value:object}){
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org",...value}).replaceAll("<","\\u003c")}}/>;
}
export function PageIdentity({locale,path,title,contact:c}:{contact:Contact;locale:Locale;path:string;title?:string}){
  const base=origin();
  const org={"@type":"NGO","@id":base+"/#organization",name:c.organization,url:base+"/en",telephone:telephone(c.phone).slice(4),email:c.email,address:{"@type":"PostalAddress",streetAddress:street(c),postOfficeBoxNumber:c.postal,addressLocality:c.city,addressCountry:c.country},contactPoint:{"@type":"ContactPoint",telephone:telephone(c.phone).slice(4),email:c.email,contactType:"general enquiries"},location:{"@type":"Place",name:c.building,hasMap:c.directions,...(c.latitude&&c.longitude?{geo:{"@type":"GeoCoordinates",latitude:Number(c.latitude),longitude:Number(c.longitude)}}:{})}};
  if(!path)return <JsonLd value={{"@graph":[org,{"@type":"WebSite",name,url:base+"/en",publisher:{"@id":org["@id"]},inLanguage:locales}]}}/>;
  const segments=path.split("/");
  const trail=["",...segments.map((_,i)=>segments.slice(0,i+1).join("/"))].flatMap(p=>{
    const text=p===path&&title?title:entry(p)?.label[locale];
    return text?[{text,href:urlFor(locale,p)}]:[];
  });
  const type=path==="contact"?"ContactPage":path==="who-we-are/about-us"?"AboutPage":"WebPage";
  return <>
    <JsonLd value={{"@type":type,...(path==="contact"?{mainEntity:org}:{}),url:base+urlFor(locale,path),name:trail.at(-1)?.text,inLanguage:locale}}/>
    <JsonLd value={{"@type":"BreadcrumbList",itemListElement:trail.map(({text,href},i)=>({"@type":"ListItem",position:i+1,name:text,item:base+href}))}}/>
    <nav className="site-container site-trail" aria-label={{en:"Breadcrumb",sw:"Njia ya ukurasa",fr:"Fil d’Ariane"}[locale]}>
      {trail.map(({text,href},i)=>i===trail.length-1?<span key={href} aria-current="page">{text}</span>:<Link key={href} href={href}>{text}</Link>)}
    </nav>
  </>;
}
