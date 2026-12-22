import { NewsUpdatesSection } from "@/components/site/news-updates-section";
import type { Locale } from "@/lib/locales";
import { publishedNews } from "./data";
import { labels } from "./model";

export function NewsLoading({locale}: {locale:Locale}) {
  return <div role="status" className="dispatch-loading site-container">
    {labels[locale].loading}…
  </div>;
}

export async function HomeNews({locale, title, limit}: {locale:Locale; title:string; limit:number}) {
  const items = await publishedNews(locale, limit);
  return <NewsUpdatesSection locale={locale} title={title} limit={limit} items={items}/>;
}
