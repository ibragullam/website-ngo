"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const photos = [
  {
    src: "/hero-community.jpg",
    alt: "Maasai community members wearing traditional clothing on the savannah",
  },
  {
    src: "/hero-savannah-safari.jpg",
    alt: "Antelope crossing the savannah beside a safari vehicle",
  },
  {
    src: "/hero-savannah-herd.jpg",
    alt: "Zebras and wildebeest moving together across the savannah",
  },
  {
    src: "/hero-cheetah.jpg",
    alt: "A cheetah resting beneath a tree",
  },
] as const;

export function HeroPhotoCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry?.isIntersecting ?? false);
    });

    observer.observe(carousel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused || isHovered || prefersReducedMotion || !isVisible) return;

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % photos.length);
    }, 6000);

    return () => window.clearInterval(intervalId);
  }, [activeIndex, isHovered, isPaused, isVisible, prefersReducedMotion]);

  const showPrevious = () => {
    setActiveIndex((index) => (index - 1 + photos.length) % photos.length);
  };
  const showNext = () => {
    setActiveIndex((index) => (index + 1) % photos.length);
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="site-hero-photo-backdrop"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        ref={carouselRef}
      >
        <div className="hero-photo-stage">
          {photos.map((photo, index) => {
            const isActive = index === activeIndex;

            return (
              <div
                className={`hero-photo-slide${isActive ? " is-active" : ""}`}
                key={photo.src}
              >
                <Image
                  alt=""
                  className="hero-photo"
                  fill
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="100vw"
                  src={photo.src}
                />
              </div>
            );
          })}
        </div>
      </div>
      <div
        aria-label="Photo slideshow controls"
        className="hero-photo-controls"
        onFocusCapture={event => { if (event.target.matches(":focus-visible")) setIsPaused(true); }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        role="group"
      >
        <button aria-label="Previous photo" onClick={showPrevious} type="button">
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          aria-label={
            prefersReducedMotion
              ? "Automatic slideshow disabled by reduced motion preference"
              : isPaused
                ? "Resume slideshow"
                : "Pause slideshow"
          }
          disabled={prefersReducedMotion}
          onClick={() => setIsPaused((paused) => !paused)}
          type="button"
        >
          {isPaused || prefersReducedMotion ? (
            <Play aria-hidden="true" />
          ) : (
            <Pause aria-hidden="true" />
          )}
        </button>
        <button aria-label="Next photo" onClick={showNext} type="button">
          <ChevronRight aria-hidden="true" />
        </button>
        <span aria-hidden="true" className="hero-photo-counter">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(photos.length).padStart(2, "0")}
        </span>
      </div>
    </>
  );
}
