import {demoMode} from "@/config/demo";
import {getPublicCmsSettings} from "@/lib/cms-public";
import {ContactDraft} from "@/components/site/contact-draft";
import {seo} from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContactAvailability } from "@/components/site/contact-availability";
import { PageHero } from "@/components/site/page-hero";
import { SiteLayout } from "@/components/site/site-layout";
import { getMessages } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/locales";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const messages = getMessages(lang);

  return seo(lang,"contact",messages.header.contact,messages.contact.description);
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const messages = getMessages(locale);
  const copy = messages.contact;
  const [settings,demo]=await Promise.all([getPublicCmsSettings(),demoMode()]);

  return (
    <SiteLayout path="contact" locale={locale} messages={messages}>
      <PageHero
        description={copy.description}
        eyebrow={copy.eyebrow}
        title={copy.title}
      />
      <section className="site-section">
        <div className="site-container contact-layout">
          <div className="contact-details">
            <p className="site-eyebrow">{copy.introLabel}</p>
            <h2>{copy.introTitle}</h2>
            <p>{copy.introDescription}</p>
            <p className="contact-privacy-note">{copy.privacyNote}</p>
          </div>
          <div><ContactDraft locale={locale} email={settings.contactEmail} demo={demo}/>
          {settings.officeLocation&&<p>{settings.officeLocation}</p>}
          {settings.contactPhone&&<a href={"tel:"+settings.contactPhone}>{settings.contactPhone}</a>}
          {!settings.contactEmail&&<ContactAvailability locale={locale} messages={messages} />}</div>
        </div>
      </section>
    </SiteLayout>
  );
}
