import {projects} from "@/lib/project-directory";
import {demoMode} from "@/config/demo";
import {getPublicCmsSettings} from "@/lib/cms-public";
import {seo} from "@/lib/seo";
import {notFound} from "next/navigation";
import {SiteLayout} from "@/components/site/site-layout";
import {getMessages} from "@/lib/i18n";
import {isLocale} from "@/lib/locales";
import {Cards} from "@/features/contact/public";
import {ContactForm,OfficeMap} from "@/features/contact/form";
import {copy} from "@/features/contact/copy";
import {location} from "@/features/contact/model";

type Props={searchParams:Promise<{subject?:string;project?:string}>;params:Promise<{lang:string}>};
export async function generateMetadata({params}:Props){
 const {lang}=await params;
 if(!isLocale(lang))notFound();
 const {contact:c}=await getPublicCmsSettings();
 return seo(lang,"contact",copy[lang].contact+" · "+c.organization,[copy[lang].intro,location(c),c.phone,c.email].join(" "));
}
export default async function ContactPage({params,searchParams}:Props){
 const {lang:l}=await params;
 if(!isLocale(l))notFound();
 const [{contact:c},demo]=await Promise.all([getPublicCmsSettings(),demoMode()]);
 const query=await searchParams;
 const project=projects.find(p=>p.id===query.project);
 const t=copy[l];
 return <SiteLayout path="contact" locale={l} messages={getMessages(l)}>
  <div className="reach">
    <header className="reach-hero"><div className="site-container"><p>{t.label}</p><h1>{t.title}</h1><div>{t.intro}</div></div></header>
    <div className="site-container"><Cards c={c} l={l}/>
      <div className="reach-panels" data-map={c.map}>
        <section id="enquiry" className="reach-compose"><h2>{t.form}</h2><ContactForm key={project?.id??query.subject} project={project?.title} partnership={!project&&query.subject==="partnership"} c={c} l={l} demo={demo}/></section>
        {c.map&&<OfficeMap c={c} l={l}/>}
      </div>
    </div>
  </div>
 </SiteLayout>
}
