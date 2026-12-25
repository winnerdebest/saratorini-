"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Globe2, Plane, ShieldCheck } from "lucide-react";
import { Spinner } from "./Spinner";

interface HeroQuickBarProps {
  isLoggedIn: boolean;
}

type Mode = "passport" | "visa" | "flight";
const MODES: Mode[] = ["passport", "visa", "flight"];

export function HeroQuickBar({ isLoggedIn }: HeroQuickBarProps) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("passport");
  const [navigating, setNavigating] = useState(false);

  // Passport fields
  const [passportService, setPassportService] = useState("santorini-passport");
  const [passportSpeed, setPassportSpeed] = useState("EXPRESS");

  // Visa fields
  const [visaDestination, setVisaDestination] = useState("");
  const [visaService, setVisaService] = useState("international-visa-filing");

  // Flight fields
  const [flightFrom, setFlightFrom] = useState("");
  const [flightTo, setFlightTo] = useState("");
  const [flightDate, setFlightDate] = useState("");

  const activeIdx = MODES.indexOf(mode);

  function navigateTo(targetPath: string) {
    setNavigating(true);
    if (isLoggedIn) {
      router.push(targetPath);
    } else {
      router.push(`/register?next=${encodeURIComponent(targetPath)}`);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (navigating) return;

    if (mode === "passport") {
      navigateTo(
        `/portal/apply?service=${encodeURIComponent(passportService)}&urgency=${passportSpeed}`
      );
      return;
    }
    if (mode === "visa") {
      const qs = new URLSearchParams({ service: visaService });
      if (visaDestination.trim()) qs.set("destination", visaDestination.trim());
      navigateTo(`/portal/apply?${qs.toString()}`);
      return;
    }
    const qs = new URLSearchParams();
    if (flightFrom.trim()) qs.set("origin", flightFrom.trim());
    if (flightTo.trim()) qs.set("destination", flightTo.trim());
    if (flightDate) qs.set("date", flightDate);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    navigateTo(`/portal/flights/new${suffix}`);
  }

  return (
    <div className="bg-surface border border-stone-line rounded-[6px] shadow-[0_24px_60px_rgba(7,14,28,0.34)] overflow-hidden">
      {/* Mode Switcher Tabs with smooth sliding indicator */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-paper-deep border-b border-stone-line md:px-6">
        <div
          role="tablist"
          aria-label="Choose a service"
          className="relative grid grid-cols-3 md:w-[390px]"
        >
          {/* Smooth sliding active burgundy underline */}
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-[2.5px] w-1/3 bg-burgundy pointer-events-none"
            style={{
              transform: `translateX(${activeIdx * 100}%)`,
              transition: "transform 220ms cubic-bezier(0.23, 1, 0.32, 1)",
            }}
          />

          <button
            type="button"
            role="tab"
            aria-selected={mode === "passport"}
            onClick={() => setMode("passport")}
            className={`min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-3 text-[13.5px] sm:text-[14px] font-medium cursor-pointer whitespace-nowrap ${
              mode === "passport"
                ? "text-navy bg-surface/80"
                : "text-ink-muted hover:text-navy"
            }`}
          >
            <BookOpen className="w-4 h-4 text-brass shrink-0" />
            <span>Passports</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "visa"}
            onClick={() => setMode("visa")}
            className={`min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-3 text-[13.5px] sm:text-[14px] font-medium cursor-pointer whitespace-nowrap ${
              mode === "visa"
                ? "text-navy bg-surface/80"
                : "text-ink-muted hover:text-navy"
            }`}
          >
            <Globe2 className="w-4 h-4 text-brass shrink-0" />
            <span>Visas</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mode === "flight"}
            onClick={() => setMode("flight")}
            className={`min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-3 text-[13.5px] sm:text-[14px] font-medium cursor-pointer whitespace-nowrap ${
              mode === "flight"
                ? "text-navy bg-surface/80"
                : "text-ink-muted hover:text-navy"
            }`}
          >
            <Plane className="w-4 h-4 text-brass shrink-0" />
            <span>Flights</span>
          </button>
        </div>

        <span className="hidden md:inline-flex items-center gap-1.5 text-[12.5px] text-verified font-medium">
          <ShieldCheck className="w-4 h-4" />
          Review first, pay later by invoice
        </span>
      </div>

      {/* Dynamic Form Strip with clean 200ms panel crossfade */}
      <form onSubmit={handleSubmit} className="p-4 sm:p-6">
        {mode === "passport" && (
          <div
            key="panel-passport"
            className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end animate-panel-in"
          >
            <div className="md:col-span-5">
              <label
                htmlFor="hero-pass-type"
                className="block text-[12.5px] font-medium text-ink-muted mb-1.5"
              >
                Passport service
              </label>
              <select
                id="hero-pass-type"
                value={passportService}
                onChange={(e) => setPassportService(e.target.value)}
                className="w-full h-[48px] px-3.5 bg-paper border border-stone-line rounded-[4px] text-[15px] font-medium text-navy"
              >
                <option value="santorini-passport">Santorini Passport Application</option>
                <option value="international-passport-renewal">
                  International Passport Renewal
                </option>
                <option value="expedited-passport-replacement">
                  Urgent or Lost Replacement
                </option>
              </select>
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="hero-pass-speed"
                className="block text-[12.5px] font-medium text-ink-muted mb-1.5"
              >
                Processing speed
              </label>
              <select
                id="hero-pass-speed"
                value={passportSpeed}
                onChange={(e) => setPassportSpeed(e.target.value)}
                className="w-full h-[48px] px-3.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy"
              >
                <option value="STANDARD">Standard Queue (5–10 Days)</option>
                <option value="EXPRESS">Express Priority Review</option>
                <option value="URGENT">Urgent Emergency Desk</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={navigating}
                className="w-full h-[48px] px-5 bg-navy text-paper text-[15px] font-medium rounded-[4px] hover:bg-navy-hover disabled:opacity-75 cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {navigating ? (
                  <>
                    <Spinner />
                    <span>Opening...</span>
                  </>
                ) : (
                  <span>Start Application</span>
                )}
              </button>
            </div>
          </div>
        )}

        {mode === "visa" && (
          <div
            key="panel-visa"
            className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end animate-panel-in"
          >
            <div className="md:col-span-5">
              <label
                htmlFor="hero-visa-dest"
                className="block text-[12.5px] font-medium text-ink-muted mb-1.5"
              >
                Destination country
              </label>
              <input
                id="hero-visa-dest"
                type="text"
                value={visaDestination}
                onChange={(e) => setVisaDestination(e.target.value)}
                placeholder="United Kingdom, France, Dubai, USA"
                className="w-full h-[48px] px-3.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/65"
              />
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="hero-visa-type"
                className="block text-[12.5px] font-medium text-ink-muted mb-1.5"
              >
                Visa category
              </label>
              <select
                id="hero-visa-type"
                value={visaService}
                onChange={(e) => setVisaService(e.target.value)}
                className="w-full h-[48px] px-3.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy"
              >
                <option value="international-visa-filing">
                  Tourist, Business or Student Visa
                </option>
                <option value="consular-priority-concierge">
                  VIP Multi-Country Concierge
                </option>
              </select>
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={navigating}
                className="w-full h-[48px] px-5 bg-navy text-paper text-[15px] font-medium rounded-[4px] hover:bg-navy-hover disabled:opacity-75 cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {navigating ? (
                  <>
                    <Spinner />
                    <span>Opening...</span>
                  </>
                ) : (
                  <span>Apply for Visa</span>
                )}
              </button>
            </div>
          </div>
        )}

        {mode === "flight" && (
          <div
            key="panel-flight"
            className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end animate-panel-in"
          >
            <div className="md:col-span-3">
              <label
                htmlFor="hero-fl-from"
                className="block text-[12.5px] font-medium text-ink-muted mb-1.5"
              >
                Flying from
              </label>
              <input
                id="hero-fl-from"
                type="text"
                value={flightFrom}
                onChange={(e) => setFlightFrom(e.target.value)}
                placeholder="City or airport"
                className="w-full h-[48px] px-3.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/65"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="hero-fl-to"
                className="block text-[12.5px] font-medium text-ink-muted mb-1.5"
              >
                Flying to
              </label>
              <input
                id="hero-fl-to"
                type="text"
                value={flightTo}
                onChange={(e) => setFlightTo(e.target.value)}
                placeholder="Athens, London, Dubai"
                className="w-full h-[48px] px-3.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/65"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="hero-fl-date"
                className="block text-[12.5px] font-medium text-ink-muted mb-1.5"
              >
                Departure date
              </label>
              <input
                id="hero-fl-date"
                type="date"
                value={flightDate}
                onChange={(e) => setFlightDate(e.target.value)}
                className="w-full h-[48px] px-3.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={navigating}
                className="w-full h-[48px] px-5 bg-burgundy text-paper text-[15px] font-medium rounded-[4px] hover:bg-burgundy/90 disabled:opacity-75 cursor-pointer inline-flex items-center justify-center gap-2"
              >
                {navigating ? (
                  <>
                    <Spinner />
                    <span>Opening...</span>
                  </>
                ) : (
                  <span>Request Flight Quote</span>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
