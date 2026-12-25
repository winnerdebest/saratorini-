"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";

export interface DestinationCardItem {
  city: string;
  subtitle: string;
  image: string;
  actionLabel: string;
  href: string;
}

export function DestinationsCarousel({
  items,
}: {
  items: DestinationCardItem[];
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  function handleScroll() {
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setActiveIndex(Math.max(0, Math.min(items.length - 1, idx)));
  }

  function scrollToIndex(index: number) {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(items.length - 1, index));
    el.scrollTo({
      left: clamped * el.clientWidth,
      behavior: "smooth",
    });
    setActiveIndex(clamped);
  }

  return (
    <div className="space-y-4">
      {/* Mobile swipeable single-frame carousel (each card stays 100% inside the frame!) */}
      <div className="sm:hidden space-y-4">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          aria-label="Popular destinations"
          className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar rounded-[6px] scroll-smooth"
        >
          {items.map((dest) => (
            <div key={dest.city} className="w-full shrink-0 snap-center">
              <Link
                href={dest.href}
                className="group relative rounded-[6px] overflow-hidden aspect-[4/4.6] bg-navy block shadow-[0_12px_28px_rgba(14,27,51,0.12)]"
              >
                <img
                  src={dest.image}
                  alt={dest.city}
                  className="dest-card-img absolute inset-0 w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/94 via-[#0B1528]/30 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 p-5 space-y-1.5">
                  <h3 className="font-serif text-[26px] text-paper leading-tight">
                    {dest.city}
                  </h3>
                  <p className="text-[14px] text-paper/85 leading-snug">
                    {dest.subtitle}
                  </p>
                  <span className="inline-block pt-1.5 text-[14px] font-medium text-brass-light underline underline-offset-4 decoration-brass-light/60">
                    {dest.actionLabel}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>

        {/* Mobile Carousel Controls: Prev/Next + Interactive Dots */}
        <div className="flex items-center justify-between gap-4 pt-1">
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose destination slide">
            {items.map((dest, idx) => (
              <button
                key={dest.city}
                type="button"
                role="tab"
                aria-selected={activeIndex === idx}
                aria-label={`View ${dest.city}`}
                onClick={() => scrollToIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  activeIndex === idx
                    ? "w-7 bg-navy"
                    : "w-2 bg-stone-line hover:bg-brass"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-[12px] text-ink-muted tabular-nums mr-1">
              {activeIndex + 1} / {items.length}
            </span>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Previous destination"
              className="w-10 h-10 inline-flex items-center justify-center rounded-[4px] border border-stone-line bg-surface text-navy hover:border-brass disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === items.length - 1}
              aria-label="Next destination"
              className="w-10 h-10 inline-flex items-center justify-center rounded-[4px] border border-stone-line bg-surface text-navy hover:border-brass disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tablet / Desktop 4-column grid with restrained sibling scroll-reveal stagger */}
      <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {items.map((dest, idx) => (
          <ScrollReveal key={dest.city} delayMs={idx * 55}>
            <Link
              href={dest.href}
              className="group relative rounded-[6px] overflow-hidden aspect-[4/5] bg-navy block shadow-[0_12px_28px_rgba(14,27,51,0.12)]"
            >
              <img
                src={dest.image}
                alt={dest.city}
                className="dest-card-img absolute inset-0 w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/94 via-[#0B1528]/30 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 p-5 space-y-1.5">
                <h3 className="font-serif text-[24px] text-paper leading-tight">
                  {dest.city}
                </h3>
                <p className="text-[13.5px] text-paper/85 leading-snug">
                  {dest.subtitle}
                </p>
                <span className="inline-block pt-1.5 text-[13.5px] font-medium text-brass-light underline underline-offset-4 decoration-brass-light/60 group-hover:text-paper transition-colors">
                  {dest.actionLabel}
                </span>
              </div>
            </Link>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
