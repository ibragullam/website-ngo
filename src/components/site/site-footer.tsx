import { ArrowUpRight, HeartHandshake } from "lucide-react";
import {headerMenus,headerActions,urlFor} from "@/lib/navigation";
import {destination} from "@/features/cms/design";
import Link from "next/link";

import { SiteBrandLogo } from "@/components/site/site-brand-logo";
import type { Locale } from "@/lib/locales";
import type { SiteMessages } from "@/lib/i18n";

export function SiteFooter({groups=headerMenus,
  locale,
  messages,
  logoUrl,
  websiteName,
  contactEmail,
  contactPhone,
  socialLinks, legal=[],
}: {
  groups?:typeof headerMenus;
  legal?:{title:string;slug:string}[];
  locale: Locale;
  messages: SiteMessages["footer"];
  logoUrl?: string;
  websiteName?: string;
  contactEmail?: string;
  contactPhone?: string;
  socialLinks?: { name: string; url: string }[];
}) {
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <div className="site-footer-brand">
          <Link className="site-brand" href={`/${locale}`}>
            <SiteBrandLogo
              alt={websiteName}
              className="site-brand-logo"
              onDark
              src={logoUrl}
            />
          </Link>
          <p>
            {messages.description}
          </p>
        </div>
        {groups.map(group=><div key={group.id} className="site-footer-col">
          <h2>{group.label[locale]}</h2>
          {group.links.map(item=><Link key={item.path} href={destination(locale,item.path)}>{item.label[locale]}</Link>)}
          {group.id==="opportunities"&&headerActions.slice(1).map(item=><Link key={item.path} prefetch={false} href={destination(locale,item.path)}>{item.label[locale]}</Link>)}
        </div>)}
        <div className="site-footer-col footer-contact">
          <h2>{messages.contact}</h2>
          {contactEmail ? (
            <a className="site-footer-contact" href={`mailto:${contactEmail}`}>
              {contactEmail}
            </a>
          ) : null}
          {contactPhone ? (
            <a className="site-footer-contact" href={`tel:${contactPhone}`}>
              {contactPhone}
            </a>
          ) : null}
          <Link className="site-footer-contact" href={`/${locale}/contact`}>
            {messages.sendMessage}
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
          <Link className="footer-staff-access" prefetch={false} href="/staff-hub">
            {{en:"Staff Access",sw:"Ingia kama mtumishi",fr:"Accès du personnel"}[locale]}
          </Link>
          {socialLinks?.map(({ name, url }) => (
            <a href={url} key={name} rel="noreferrer" target="_blank">{name}</a>
          ))}
        </div>
      </div>
      <div className="site-footer-bottom">
        <span>{messages.copyright}</span>
        {legal.map(item=><Link key={item.slug} href={urlFor(locale,item.slug)}>{item.title}</Link>)}
        <span className="site-footer-note">
          <HeartHandshake aria-hidden="true" className="size-4" />
          {messages.motto}
        </span>
      </div>
    </footer>
  );
}
