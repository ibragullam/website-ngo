import Link from "next/link";

import { CmsUserForm } from "@/components/cms/cms-forms";
import { requireCmsPermission } from "@/lib/cms-auth";

export const instant = false;

export default async function NewCmsUserPage() {
  await requireCmsPermission("cms:users");
  return (
    <div className="cms-page">
      <div className="cms-page-heading">
        <div>
          <p className="cms-eyebrow">ACCESS CONTROL</p>
          <h1>Create a user</h1>
          <p>Set the account credentials and assign a CMS role.</p>
        </div>
        <Link className="cms-button cms-button-secondary" href="/admin/cms/users">Back to users</Link>
      </div>
      <section className="cms-panel"><CmsUserForm /></section>
    </div>
  );
}
