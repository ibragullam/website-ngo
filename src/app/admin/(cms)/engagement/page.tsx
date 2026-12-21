import Link from "next/link";
import {requireCmsPermission} from "@/lib/cms-auth";
import {getPublicCmsSettings} from "@/lib/cms-public";

export const instant=false;
export default async function Engagement(){
  await requireCmsPermission("cms:settings");
  const s=await getPublicCmsSettings();
  const channels=[["Email",s.contactEmail],["Telephone",s.contactPhone],["Office",s.officeLocation],["Facebook",s.facebookUrl],["LinkedIn",s.linkedinUrl],["Instagram",s.instagramUrl]];
  return <div className="cms-page">
    <header className="cms-page-heading"><div><p className="cms-eyebrow">PUBLIC CHANNELS</p><h1>Engagement</h1><p>Verify contact information before sharing it on the website.</p></div>
    <Link href="/admin/website/contact-settings" className="cms-button cms-button-primary">Edit contact details</Link></header>
    <div className="hub-panels">{channels.map(([k,v])=><section key={k} className="cms-panel hub-card"><h2>{k}</h2><p>{v||"Not configured"}</p></section>)}</div>
    <div className="studio-row"><Link className="cms-button cms-button-secondary" href="/en/contact">View contact page</Link><Link href="/admin/cms/posts" className="cms-button cms-button-secondary">News & updates</Link></div>
  </div>;
}
