import Link from "next/link";
import {Globe,PanelsTopLeft,Newspaper,Settings,ArrowUpRight,FileImage,Search} from "lucide-react";
import {requireCmsPermission} from "@/lib/cms-auth";
import {getPublicCmsSettings} from "@/lib/cms-public";

export const instant=false;
export default async function Website(){
  const p=await requireCmsPermission();
  const site=await getPublicCmsSettings();
  const cards=[
    {name:"Homepage & navigation",href:"/admin/cms/studio",description:"Preview layouts, edit menus and publish branding changes.",icon:PanelsTopLeft,settings:true},
    {name:"Content library",href:"/admin/cms/library",description:"Find pages, review drafts and check scheduled publication.",icon:Newspaper},
    {name:"Media library",href:"/admin/cms/media",description:"Browse images and check where they appear.",icon:FileImage},
    {name:"SEO & marketing",href:"/admin/seo",description:"Find missing metadata and inspect public search listings.",icon:Search},
    {name:"Engagement",href:"/admin/engagement",description:"Review public contact channels and social profiles.",icon:Globe,settings:true},
    {name:"Site settings",href:"/admin/cms/settings",description:"Manage the site identity, news feed and maintenance mode.",icon:Settings,settings:true}
  ];
  return <div className="cms-page">
    <header className="cms-page-heading"><div><p className="cms-eyebrow">{site.websiteName}</p>
    <h1>Website management</h1><p>{site.maintenanceMode?"Maintenance mode enabled":"Public website enabled"}</p></div>
    <Link className="cms-button cms-button-primary" href="/en" target="_blank">View website <ArrowUpRight size={16}/></Link></header>
    <div className="hub-panels">{cards.filter(c=>!c.settings||p.permissions.has("cms:settings")).map(({name,description,href,icon:Icon})=>
      <Link key={href} href={href} className="cms-panel hub-card"><Icon size={24}/><h2>{name}</h2><p>{description}</p></Link>)}</div>
    <section className="cms-panel"><h2>Localized editions</h2><div className="studio-row">{[["en","English"],["sw","Kiswahili"],["fr","Français"]].map(([locale,label])=>
      <Link key={locale} className="cms-button cms-button-secondary" href={"/"+locale} target="_blank">{label} ↗</Link>)}</div></section>
  </div>;
}
