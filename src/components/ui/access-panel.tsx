import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { ThemeToggle } from "../theme-toggle";
import { SiteBrandLogo } from "../site/site-brand-logo";

export function AccessPanel({ children, staff = false }: { children: ReactNode; staff?: boolean }) {
  const href = staff ? "/en" : "/en/work-with-us/careers";
  return <main className="recruitment-login-page access">
    <div className="access-image">
      <Image src={staff ? "/hero-community.jpg" : "/mission-community-children.jpg"} alt="" fill sizes="(min-width: 900px) 48vw, 1px" />
      <div><span>Hand in Hand Eastern Africa</span><p>Empowering communities.<br />Changing lives.</p></div>
    </div>
    <div className="access-body">
      <div className="access-bar">
        <Link href={href}><ArrowLeft size={17} />{staff ? "Home" : "Careers"}</Link>
        <ThemeToggle />
      </div>
      <section className="recruitment-login-card" aria-labelledby="access-title">
        <Link href={href} className="access-logo"><SiteBrandLogo className="recruitment-login-logo" /></Link>
        {children}
      </section>
    </div>
  </main>;
}
