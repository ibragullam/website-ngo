import { AccessPanel } from "@/components/ui/access-panel";
import {logoutAction} from "@/app/admin/actions";
import Link from "next/link";

export const metadata = {
  title: "Access restricted",
  robots: { index: false, follow: false },
};

export default function RecruitmentUnauthorizedPage() {
  return (
    <AccessPanel staff>
        <p className="recruitment-login-eyebrow">Access restricted</p>
        <h1 id="access-title">Access restricted</h1>
        <p>Your account does not have access to this workspace. Contact your administrator if you need a different role.</p>
        <Link className="recruitment-button recruitment-button-primary" href="/en">
          Return to website
        </Link>
        <form action={logoutAction}><button type="submit">Sign out and switch accounts</button></form>
    </AccessPanel>
  );
}
