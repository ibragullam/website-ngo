import {TrafficChoice} from "@/features/traffic/choice";
import {Address} from "@/features/contact/public";
import {telephone,type Contact} from "@/features/contact/model";
import {copy} from "@/features/contact/copy";
import { ArrowUpRight, HeartHandshake } from "lucide-react";
import {entry,headerMenus,headerActions,urlFor} from "@/lib/navigation";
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
  contact,
  socialLinks, legal=[], traffic=false,
}: {
  traffic?:boolean;
  groups?:typeof headerMenus;
  legal?:{title:string;slug:string}[];
  locale: Locale;
  messages: SiteMessages["footer"];
  logoUrl?: string;
  websiteName?: string;
  contact?: Contact;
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
        {[groups.slice(0,1),groups.slice(1,2),groups.slice(2)].map(column=><div className="reach-navcol" key={column[0]?.id}>{column.map(group=><div key={group.id} className="site-footer-col">
          <h2>{group.label[locale]}</h2>
          {group.links.map(item=><Link key={item.path} href={destination(locale,item.path)}>{item.label[locale]}</Link>)}
          {group.id==="opportunities"&&headerActions.slice(1).map(item=><Link key={item.path} prefetch={false} href={destination(locale,item.path)}>{item.label[locale]}</Link>)}
        </div>)}</div>)}
        <div className="site-footer-col footer-contact">
          <h2>{copy[locale].contact}</h2>
          {contact?.footer&&<><Address c={contact}/>
          <a href={telephone(contact.phone)}>{contact.phone}</a>
          <a href={"mailto:"+contact.email}>{contact.email}</a>
          <a href={contact.directions} target="_blank" rel="noreferrer">{copy[locale].directions} ↗</a></>}
          <Link className="site-footer-contact" href={`/${locale}/contact`}>
            {messages.sendMessage}
            <ArrowUpRight aria-hidden="true" className="size-3.5" />
          </Link>
          <Link className="footer-staff-access" prefetch={false} href="/staff-hub">
            {{en:"Staff Access",sw:"Ingia kama mtumishi",fr:"Accès du personnel"}[locale]}
          </Link>
          {socialLinks?.map(({ name, url }) => (
            <a href={url} key={name} rel="noreferrer" target="_blank">{name} <ArrowUpRight aria-hidden size={15}/></a>
          ))}
        </div>
      </div>
      <div className="site-footer-bottom">
        <span>{messages.copyright}</span>
        {traffic && <TrafficChoice locale={locale}/>}
        <Link href={urlFor(locale,"site-map")}>{entry("site-map")!.label[locale]}</Link>
        {legal.map(item=><Link key={item.slug} href={urlFor(locale,item.slug)}>{item.title}</Link>)}
        <span className="site-footer-note">
          <HeartHandshake aria-hidden="true" className="size-4" />
          {messages.motto}
        </span>
      </div>
    </footer>
  );
}
