import { ArrowRight, Clock3 } from "lucide-react";
import Link from "next/link";

import type { SiteMessages } from "@/lib/i18n";
import type { Locale } from "@/lib/locales";

export function ContactAvailability({
  locale,
  messages,
}: {
  locale: Locale;
  messages: SiteMessages;
}) {
  const copy = messages.contact;

  return (
    <section aria-labelledby="contact-channel-title" className="contact-availability-panel">
      <div className="contact-availability-heading">
        <span className="contact-availability-icon">
          <Clock3 aria-hidden="true" className="size-5" />
        </span>
        <div>
          <h2 id="contact-channel-title">{copy.formTitle}</h2>
          <p>{copy.formDescription}</p>
        </div>
      </div>
      <div className="contact-channel-card" role="status">
        <p>{copy.mailtoNotice}</p>
      </div>
      <Link className="site-button site-button-blue contact-availability-link" href={`/${locale}/what-we-do/programs`}>
        {messages.header.programs}
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
}
