"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Globe2, Plane, CheckCircle2 } from "lucide-react";

interface HeroServiceSelectorProps {
  isLoggedIn: boolean;
}

type NeedType = "passport" | "visa" | "flight";

const OPTIONS: Record<
  NeedType,
  {
    title: string;
    shortLabel: string;
    badge: string;
    description: string;
    bullets: string[];
    ctaLabel: string;
    loggedInHref: string;
    loggedOutHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    image?: string;
  }
> = {
  passport: {
    title: "Santorini & International Passports",
    shortLabel: "Get a Passport",
    badge: "Most Popular",
    description:
      "Applying for a Santorini Passport, renewing an expiring passport, or replacing a lost one? Upload your ID and photo—our team checks everything for you.",
    bullets: [
      "Upload your photo & documents from your phone or laptop",
      "Our team checks your file before you pay anything",
      "Log in anytime to see your status, invoice & approval",
    ],
    ctaLabel: "Start Passport Application",
    loggedInHref: "/portal/apply?service=santorini-passport",
    loggedOutHref: "/register?next=/portal/apply?service=santorini-passport",
    secondaryLabel: "See required documents",
    secondaryHref: "/services/santorini-passport",
    image: "/images/santorini-passport.jpg",
  },
  visa: {
    title: "International Travel Visas",
    shortLabel: "Get a Visa",
    badge: "Worldwide",
    description:
      "Need a tourist, business, or student visa for an upcoming trip? We guide you through the exact paperwork and submit your application without stress.",
    bullets: [
      "Clear document checklist before you start",
      "Real agents verify your forms to avoid rejections",
      "Simple invoice sent only after your documents pass review",
    ],
    ctaLabel: "Start Visa Application",
    loggedInHref: "/portal/apply?service=international-visa-filing",
    loggedOutHref: "/register?next=/portal/apply?service=international-visa-filing",
    secondaryLabel: "View visa services",
    secondaryHref: "/services?category=visa",
  },
  flight: {
    title: "International Airline Bookings",
    shortLabel: "Book a Flight",
    badge: "All Airlines",
    description:
      "Tell us where you're flying, your travel dates, and how many people are traveling. Our travel agents find the best flight options and book your ticket.",
    bullets: [
      "One-way, round-trip, or multi-city flights worldwide",
      "Economy, Premium Economy, Business & First Class",
      "Receive your flight quote, invoice & e-ticket in your account",
    ],
    ctaLabel: "Request a Flight Quote",
    loggedInHref: "/portal/flights/new",
    loggedOutHref: "/register?next=/portal/flights/new",
    secondaryLabel: "How flight booking works",
    secondaryHref: "/flights",
    image: "/images/flight-booking.jpg",
  },
};

export function HeroServiceSelector({ isLoggedIn }: HeroServiceSelectorProps) {
  const [selected, setSelected] = useState<NeedType>("passport");
  const current = OPTIONS[selected];

  return (
    <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden shadow-[0_14px_34px_rgba(14,27,51,0.08)]">
      <div className="h-1.5 bg-burgundy" />

      {/* 3 Clear Visual Service Tabs */}
      <div className="p-3 bg-paper-deep border-b border-stone-line grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setSelected("passport")}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-[4px] text-[13px] font-medium transition-colors cursor-pointer ${
            selected === "passport"
              ? "bg-navy text-paper"
              : "bg-surface text-navy border border-stone-line hover:border-brass"
          }`}
        >
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>Passports</span>
        </button>

        <button
          type="button"
          onClick={() => setSelected("visa")}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-[4px] text-[13px] font-medium transition-colors cursor-pointer ${
            selected === "visa"
              ? "bg-navy text-paper"
              : "bg-surface text-navy border border-stone-line hover:border-brass"
          }`}
        >
          <Globe2 className="w-4 h-4 shrink-0" />
          <span>Visas</span>
        </button>

        <button
          type="button"
          onClick={() => setSelected("flight")}
          className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 py-2.5 px-2 rounded-[4px] text-[13px] font-medium transition-colors cursor-pointer ${
            selected === "flight"
              ? "bg-navy text-paper"
              : "bg-surface text-navy border border-stone-line hover:border-brass"
          }`}
        >
          <Plane className="w-4 h-4 shrink-0" />
          <span>Flights</span>
        </button>
      </div>

      {/* Visual preview when Passport is selected */}
      {current.image && (
        <div className="bg-paper-deep border-b border-stone-line aspect-[16/9] overflow-hidden">
          <img
            src={current.image}
            alt="Santorini Passport"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Selected Service Body */}
      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-serif text-[24px] text-navy leading-snug">
            {current.title}
          </h2>
          <span className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-[3px] border border-brass/60 bg-brass-soft text-[#73571E] shrink-0">
            {current.badge}
          </span>
        </div>

        <p className="text-[14.5px] text-ink-muted leading-relaxed">
          {current.description}
        </p>

        <ul className="space-y-2 pt-1">
          {current.bullets.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-[13.5px] text-navy"
            >
              <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="pt-2 space-y-2.5">
          <Link
            href={isLoggedIn ? current.loggedInHref : current.loggedOutHref}
            className="flex items-center justify-center gap-2 w-full py-3 px-4 bg-navy text-paper text-[15px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
          >
            <span>{current.ctaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href={current.secondaryHref}
            className="block w-full text-center py-2 text-[13.5px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy"
          >
            {current.secondaryLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
