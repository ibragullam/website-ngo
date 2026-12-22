"use client";

import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { labels, type Story } from "@/features/news/model";
import type { Locale } from "@/lib/locales";

type Feed = { locale: Locale; items: Story[] };

function StoryCard({ item, locale, lead = false }: { item: Story; locale: Locale; lead?: boolean }) {
  const copy = labels[locale];
  const url = `/${locale}/media/news/${item.slug}`;
  return (
    <article className={lead ? "dispatch-lead" : "dispatch-card"}>
      {item.imageUrl && (
        <div className="dispatch-photo" data-legacy={item.imageUrl === "/news-champs-malnutrition.jpg" || undefined}>
          <Image alt={item.imageAlt} src={item.imageUrl} fill sizes={lead ? "(max-width: 849px) 95vw, 660px" : "(max-width: 700px) 94vw, 420px"} loading="lazy" />
        </div>
      )}
      <div className="dispatch-copy">
        <div className="dispatch-meta">
          <span>{item.category}</span>
          <time dateTime={item.date}>{new Date(item.date).toLocaleDateString(locale, {
            day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
          })}</time>
        </div>
        <h3><Link href={url}>{item.title}</Link></h3>
        {item.excerpt && <p>{item.excerpt}</p>}
        <div className="dispatch-links">
          <Link href={url}>{copy.read}<span className="sr-only"> · {item.title}</span><ArrowRight aria-hidden size={19}/></Link>
          {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer">
            {copy.source}<ArrowUpRight aria-hidden size={16}/>
          </a>}
        </div>
      </div>
    </article>
  );
}

export function NewsCards({items, locale, archive = false}: Feed & {archive?: boolean}) {
  const grid = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(12);
  const visible = archive ? items.slice(0, count) : items;
  useEffect(() => {
    if (!grid.current || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("dispatch-enter");
        observer.unobserve(entry.target);
      }
    });
    grid.current.querySelectorAll(".dispatch-card:not(.dispatch-enter)").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [count, items]);

  return (
    <>
      {archive && <h2 className="sr-only">{labels[locale].latest}</h2>}
      <div className="dispatch-grid" ref={grid}>
        {visible.map(item => <StoryCard key={item.slug} item={item} locale={locale} lead={archive && items.length === 1}/>)}
      </div>
      {visible.length < items.length && <button type="button" className="site-button dispatch-more"
        onClick={() => {
          const next = visible.length;
          setCount(n => n + 12);
          requestAnimationFrame(() => grid.current?.querySelectorAll<HTMLAnchorElement>("h3 a")[next]?.focus());
        }}>
        {{en:"Show more stories",sw:"Onyesha zaidi",fr:"Voir plus d’articles"}[locale]}
      </button>}
    </>
  );
}

export function NewsUpdatesSection({locale, title, items, limit}: Feed & {title:string; limit:number}) {
  const [index, setIndex] = useState(0);
  if (!items.length) return null;
  const copy = labels[locale];
  const featured = items.filter(item => item.featured);
  const slides = featured.length ? featured.slice(0, limit) : items.slice(0, items.length > 2 ? Math.min(3, items.length - 1) : items.length);
  const cards = items.slice(0, limit).filter(item => !slides.includes(item));
  const active = index % slides.length;
  const item = slides[active];
  return (
    <section className="dispatch" aria-labelledby="news-updates-title">
      <div className="site-container">
        <div className="dispatch-heading">
          <h2 id="news-updates-title">{title || copy.news}</h2>
          {slides.length > 1 && <div className="dispatch-controls">
            <button aria-label={copy.previous} onClick={()=>setIndex((active+slides.length-1)%slides.length)} type="button"><ChevronLeft/></button>
            <span>{active+1} / {slides.length}</span>
            <button aria-label={copy.next} onClick={()=>setIndex((active+1)%slides.length)} type="button"><ChevronRight/></button>
          </div>}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <StoryCard key={item.slug} item={item} locale={locale} lead/>
        </div>
        {!!cards.length && <NewsCards items={cards} locale={locale}/>}
        <Link className="dispatch-all" href={`/${locale}/media/news`}>{copy.all}<ArrowRight aria-hidden size={19}/></Link>
      </div>
    </section>
  );
}
