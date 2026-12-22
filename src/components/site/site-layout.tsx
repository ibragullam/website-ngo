import {trafficMode} from "@/features/traffic/report";
import {ContactPreview} from "@/features/contact/public";
import {theme,tokens,menus} from "@/features/cms/design";
import {parse} from "@/features/cms/blocks";
import {PartnerBlocks} from "@/features/partners/section";
import {prisma} from "@/lib/prisma";
import {findCmsOrganizationId} from "@/features/cms/shared";
import {pages} from "@/lib/public-content";
import {PreviewSection} from "./editorial";
import {CrossLinks} from "./collections";
import {demoMode} from "@/config/demo";
import { PageIdentity } from "@/lib/seo";
import { Suspense, type ReactNode } from "react";

import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getPublicCmsSettings } from "@/lib/cms-public";
import type { Locale } from "@/lib/locales";
import type { SiteMessages } from "@/lib/i18n";

const maintenanceCopy = {
  en: {
    title: "We’ll be back soon",
    description: "Our website is undergoing scheduled maintenance. Please check back shortly.",
  },
  sw: {
    title: "Tutarudi hivi karibuni",
    description: "Tovuti yetu inafanyiwa matengenezo. Tafadhali tembelea tena baadaye.",
  },
  fr: {
    title: "Nous serons bientôt de retour",
    description: "Notre site est en maintenance. Veuillez revenir dans un instant.",
  },
} as const;

export function SiteLayout({
  children,
  locale,
  messages, path="", title, fallbackPath,homepage=false,
}: {
  children: ReactNode;
  locale: Locale;
  messages: SiteMessages; homepage?:boolean;path?:string; title?:string; fallbackPath?:string;
}) {
  return (
    <Suspense
      fallback={
        <div className="public-site" lang={locale}>
          <SiteHeader locale={locale} messages={messages} />
          <main aria-busy="true" className="site-content-loading" />
          <SiteFooter locale={locale} messages={messages.footer} />
        </div>
      }
    >
      <ConfiguredSiteLayout homepage={homepage} path={path} title={title} fallbackPath={fallbackPath}
        locale={locale}
        messages={messages}
      >
        {children}
      </ConfiguredSiteLayout>
    </Suspense>
  );
}

async function ConfiguredSiteLayout({
  children,
  locale,
  messages, path="", title, fallbackPath,homepage=false,
}: {
  children: ReactNode;
  locale: Locale;
  messages: SiteMessages; homepage?:boolean;path?:string; title?:string; fallbackPath?:string;
}) {
  const [settings,demo,records] = await Promise.all([getPublicCmsSettings(),demoMode(),pages(locale)]);
  const c=settings.contact;
  const live=demo?null:await prisma.cmsSetting.findUnique({where:{organizationId_key:{organizationId:await findCmsOrganizationId(),key:"design:"+locale}}});
  const design=theme.safeParse(live?.value).data;
  const custom=design?.custom&&homepage?parse(design.content):null;
  const socialLinks = [
    { name: "Facebook", url: settings.facebookUrl },
    { name: "Instagram", url: settings.instagramUrl },
    { name: "LinkedIn", url: settings.linkedinUrl },
  ].filter(({ url }) => /^https?:\/\//i.test(url));

  return (
    <div className={design?"public-site studio-theme":"public-site"} style={tokens(design)} data-palette={design?.palette} data-cards={design?.cards} lang={locale}>
      {design?.icon&&<link rel="icon" href={design.icon}/>}
      <SiteHeader design={design?{utility:design.utility,toggle:design.toggle,language:design.language}:undefined} groups={menus(design,locale)}
        locale={locale}
        demo={demo} social={socialLinks} phone={c.showPhone?c.phone:undefined} email={c.showEmail?c.email:undefined} office={c.showCity?settings.officeLocation:undefined} directions={c.directions}
        fallbackPath={fallbackPath} logoUrl={settings.logoUrl}
        messages={messages}
        websiteName={settings.websiteName}
      />
      <main id="main-content" tabIndex={-1}>
        {settings.maintenanceMode ? (
          <section aria-labelledby="maintenance-title" className="site-section">
            <div className="site-container site-maintenance">
              <p className="site-eyebrow">{settings.websiteName}</p>
              <h1 id="maintenance-title">{maintenanceCopy[locale].title}</h1>
              <p>{maintenanceCopy[locale].description}</p>
            </div>
          </section>
        ) : <><PageIdentity contact={c} locale={locale} path={path} title={title}/>{custom?<PartnerBlocks l={locale} items={custom}/>:children}<CrossLinks path={path} locale={locale}/>{homepage&&c.home&&<ContactPreview c={c} l={locale}/>}{demo&&["who-we-are/about-us","what-we-do/programs","work-with-us/careers"].includes(path)&&<PreviewSection path={path} locale={locale}/>}</>}
      </main>
      <SiteFooter traffic={!demo && !settings.maintenanceMode && trafficMode()!=="off"} groups={menus(design,locale)}
        legal={records.filter(r=>["privacy-policy","terms-of-use"].includes(r.slug))}
        contact={c}
        locale={locale}
        logoUrl={settings.logoUrl}
        messages={{...messages.footer,description:design?.description||messages.footer.description,copyright:design?.copyright||messages.footer.copyright}}
        socialLinks={socialLinks}
        websiteName={settings.websiteName}
      />
    </div>
  );
}
