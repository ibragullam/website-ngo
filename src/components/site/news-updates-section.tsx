"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export type NewsUpdateItem = {
  title: string;
  excerpt: string | null;
  slug: string;
  publishedAt: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
};

export function NewsUpdatesSection({
  locale,
  title,
  items,
}: {
  locale: "en" | "sw" | "fr";
  title: string;
  items: NewsUpdateItem[];
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % items.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [items.length]);

  if (!items.length) return null;

  function move(direction: -1 | 1) {
    setActive((current) => (current + direction + items.length) % items.length);
  }

  const item = items[active];

  return (
    <section className="site-news-updates" aria-labelledby="news-updates-title">
      <div className="site-container">
        <h2 id="news-updates-title">{title}</h2>
        <div className="site-news-carousel">
          <div className="site-news-copy" aria-live="polite">
            <h3>
              <Link href={`/${locale}/media/news/${item.slug}`}>{item.title}</Link>
            </h3>
            {item.excerpt ? <p>{item.excerpt}</p> : null}
            <Link className="site-text-link" href={`/${locale}/media/news/${item.slug}`}>
              Read update
              <ChevronRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          {item.imageUrl ? (
            <Link
              aria-label={item.title}
              className="site-news-image"
              href={`/${locale}/media/news/${item.slug}`}
            >
              <Image
                alt={item.imageAlt ?? item.title}
                fill
                sizes="(max-width: 760px) 100vw, 430px"
                src={item.imageUrl}
                unoptimized
              />
            </Link>
          ) : null}
        </div>
        <div className="site-news-controls">
          <button
            aria-label="Previous update"
            onClick={() => move(-1)}
            type="button"
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <div className="site-news-dots" role="tablist" aria-label="News updates">
            {items.map((update, index) => (
              <button
                aria-label={`Show update ${index + 1}: ${update.title}`}
                aria-selected={active === index}
                className={active === index ? "is-active" : ""}
                key={update.slug}
                onClick={() => setActive(index)}
                role="tab"
                type="button"
              />
            ))}
          </div>
          <button aria-label="Next update" onClick={() => move(1)} type="button">
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
