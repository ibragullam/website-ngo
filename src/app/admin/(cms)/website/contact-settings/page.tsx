import {Profile} from "@/features/contact/admin";
import {agents,routeOwner} from "@/features/contact/inbox";
import {requireCmsPermission} from "@/lib/cms-auth";
import {getPublicCmsSettings} from "@/lib/cms-public";
import Link from "next/link";

export const instant=false;
export default async function Settings(){
 const {organizationId}=await requireCmsPermission("cms:settings");
 const [{contact},people,owner]=await Promise.all([getPublicCmsSettings(),agents(organizationId),routeOwner(organizationId)]);
 return <div className="cms-page"><header className="cms-page-heading"><div><p className="cms-eyebrow">Website management</p>
  <h1>Contact &amp; Organization Details</h1></div><Link className="cms-button cms-button-secondary" href="/admin/contact-messages">Contact messages</Link></header>
  <Profile initial={contact} people={people} owner={owner}/>
 </div>
}
