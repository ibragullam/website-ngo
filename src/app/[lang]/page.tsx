import {Approach} from "@/components/site/approach";
import {HomePartners} from "@/features/partners/section";
import {demoMode} from "@/config/demo";
import {PublishedHighlights} from "@/components/site/collections";
import {PreviewHome} from "@/components/site/editorial";
import {Impact} from "@/features/impact/section";
import {seo} from "@/lib/seo";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Droplets,
  HandHeart,
  HeartPulse,
  Leaf,
} from "lucide-react";
import Image from "next/image";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { HeroPhotoCarousel } from "@/components/site/hero-photo-carousel";
import {
  NewsUpdatesSection,
  type NewsUpdateItem,
} from "@/components/site/news-updates-section";
import { ProgramCard } from "@/components/site/program-card";
import { SiteLayout } from "@/components/site/site-layout";
import { findCmsOrganizationId } from "@/features/cms/shared";
import { getPublicCmsSettings } from "@/lib/cms-public";
import { getMessages } from "@/lib/i18n";
import { isLocale, type Locale } from "@/lib/locales";
import { prisma } from "@/lib/prisma";

export const instant = false;

const highlightIcons = [BookOpen, Leaf, HeartPulse, Droplets];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const messages = getMessages(lang);

  return seo(lang,"",messages.header.home,messages.home.description);
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const locale: Locale = lang;
  const messages = getMessages(locale);
  const copy = messages.home;
  const settings = await getPublicCmsSettings();
  if(await demoMode())return <SiteLayout locale={locale} messages={messages}><PreviewHome locale={locale} newsEnabled={settings.newsSectionEnabled}/><HomePartners l={locale}/></SiteLayout>;
  let newsItems: NewsUpdateItem[] = [];
  if (settings.newsSectionEnabled) {
    const organizationId = await findCmsOrganizationId();
    const posts = await prisma.cmsPost.findMany({
      where: {
        organizationId,
        locale,
        status: "PUBLISHED",
        deletedAt: null,
        publishedAt: { lte:new Date() },
      },
      orderBy: { publishedAt: "desc" },
      take: Math.min(3,settings.newsSectionCount),
      select: {
        title: true,
        slug: true,
        excerpt: true,
        publishedAt: true,
        featuredMedia: {
          select: { storageKey: true, altText: true },
        },
      },
    });
    newsItems = posts.map((post) => ({
      title: post.title,
      excerpt: post.excerpt,
      slug: post.slug,
      publishedAt: post.publishedAt?.toISOString() ?? null,
      imageUrl: post.featuredMedia
        ? `/uploads/cms/${post.featuredMedia.storageKey}`
        : post.slug === "tackling-malnutrition-champs-data-to-action"
          ? "/news-champs-malnutrition.jpg"
          : null,
      imageAlt: post.featuredMedia?.altText ?? null,
    }));
  }

  return (
    <SiteLayout homepage path="" locale={locale} messages={messages}>
      <section className="site-hero live-cover">
        <div className="site-container site-hero-grid">
          <div className="site-hero-copy">
            <div className="site-hero-badge">
              <BadgeCheck aria-hidden="true" className="size-4" />
              {copy.badge}
            </div>
            <h1>
              {copy.titleFirst}
              <br />
              <em>{copy.titleSecond}</em>
            </h1>
            <p className="site-hero-description">{copy.description}</p>
            <div className="site-hero-actions">
              <Link
                className="site-button site-button-red"
                href={`/${locale}/what-we-do/programs`}
              >
                {copy.programsCta}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                className="site-button site-button-outline"
                href={`/${locale}/who-we-are/about-us`}
              >
                {copy.aboutCta}
              </Link>
            </div>
          </div>
          <div className="hero-frame"><HeroPhotoCarousel /></div>
        </div>
      </section>
      <Impact l={locale} position="After hero"/>

      <section className="ed-band site-container ed-org">
        <Image src="/mission-community-children.jpg" width={840} height={560} sizes="(max-width:930px) 90vw, 46vw" alt={messages.about.storyArt}/>
        <div><p className="kicker">{messages.about.eyebrow}</p><h2>{messages.about.storyTitle}</h2>
          <p>{messages.about.description}</p><Link className="ed-more" href={`/${locale}/who-we-are`}>{copy.aboutCta}<ArrowRight/></Link></div>
      </section>
      <Approach locale={locale} home/>
      <section className="site-section" id="areas-of-work">
        <div className="site-container">
          <div className="site-section-heading">
            <p className="site-eyebrow">{copy.areasLabel}</p>
            <h2>{copy.areasTitle}</h2>
            <p>{copy.areasDescription}</p>
          </div>
          <div className="site-highlight-grid">
            {copy.highlights.map((highlight, index) => {
              const Icon = highlightIcons[index];
              return (
                <article className="site-highlight" key={highlight.title}>
                  <span className={`site-highlight-icon highlight-${index + 1}`}>
                    <Icon aria-hidden="true" className="size-6" strokeWidth={1.8} />
                  </span>
                  <h3>{highlight.title}</h3>
                  <p>{highlight.description}</p>
                </article>
              );
            })}
          </div>
          <div className="site-inline-link">
            <Link href={`/${locale}/what-we-do/programs`}>
              {copy.allAreas}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="site-mission-section">
        <div className="site-container site-mission-grid">
          <div className="site-mission-art" aria-hidden="true">
            <div className="mission-art-ring mission-art-ring-one" />
            <div className="mission-art-ring mission-art-ring-two" />
            <div className="mission-art-center">
              <HandHeart aria-hidden="true" className="size-16" strokeWidth={1.2} />
              <span>{copy.artTitle}</span>
            </div>
            <div className="mission-art-caption">
              <span className="mission-art-caption-dot" />
              <span>{messages.footer.motto}</span>
            </div>
          </div>
          <div className="site-mission-copy">
            <p className="site-eyebrow">{copy.missionLabel}</p>
            <h2>{copy.missionTitle}</h2>
            <p>{copy.missionDescription}</p>
            <ul className="site-check-list">
              {copy.missionPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <Link className="site-text-link" href={`/${locale}/who-we-are/about-us`}>
              {copy.missionCta}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="site-section site-program-preview">
        <div className="site-container">
          <div className="site-section-heading site-section-heading-row">
            <div>
              <p className="site-eyebrow">{copy.impactLabel}</p>
              <h2>{copy.impactTitle}</h2>
              <p>{copy.impactDescription}</p>
            </div>
          </div>
          <div className="program-grid">
            {messages.programs.items.slice(0, 3).map((program, index) => (
              <ProgramCard
                index={index}
                key={program.name}
                program={program}
              />
            ))}
          </div>
          <Link
            className="site-button site-button-blue home-programs-link"
            href={`/${locale}/what-we-do/programs`}
          >
            {copy.allPrograms}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>

      <HomePartners l={locale} position="Before highlights"/>
      <PublishedHighlights locale={locale}/>
      <Impact l={locale} position="Before news"/>
      <HomePartners l={locale} position="Before news"/>
      {settings.newsSectionEnabled ? (
        <NewsUpdatesSection
          items={newsItems}
          locale={locale}
          title={settings.newsSectionTitle || "News & Updates"}
        />
      ) : null}

      <HomePartners l={locale} position="Before team"/>
      <section className="site-section site-team-section">
        <div className="site-container">
          <div className="site-team-heading">
            <p className="site-eyebrow">{copy.teamEyebrow}</p>
            <h2>
              <span>{copy.teamTitleFirst}</span>{" "}
              <em>{copy.teamTitleSecond}</em>
            </h2>
          </div>
          <div className="site-team-grid">
            {copy.teamMembers.map((member) => (
              <article className="site-team-card" key={member.name}>
                <Image
                  alt={member.name}
                  className="site-team-portrait"
                  height={104}
                  src={member.image}
                  width={104}
                />
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <HomePartners l={locale} position="Before contact"/>
      <Impact l={locale} position="Before contact"/>
          </SiteLayout>
  );
}
