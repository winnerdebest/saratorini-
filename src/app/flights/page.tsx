import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getCurrentUser } from "@/lib/auth";
import { getAgencySettings } from "@/lib/settings";
import { buildMailtoUrl } from "@/lib/format";
import {
  Plane,
  CheckCircle2,
  ArrowRight,
  Mail,
  Calendar,
  Users,
  Ticket,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PublicFlightsPage() {
  const [user, settings] = await Promise.all([
    getCurrentUser(),
    getAgencySettings(),
  ]);

  const requestHref = user
    ? "/portal/flights/new"
    : "/register?next=/portal/flights/new";
  const contactEmailUrl = buildMailtoUrl(
    settings.supportEmail,
    "International Flight Booking Inquiry",
    "Hello Santorini Passport & Travel Agency,\n\nI would like to inquire about booking an international flight."
  );

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1">
        <section className="border-b border-stone-line bg-paper">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <h1 className="font-serif text-[38px] sm:text-[48px] leading-[1.08] text-navy">
                Book International Flights Without the Hassle
              </h1>
              <p className="text-[16px] leading-[1.65] text-ink-muted max-w-[58ch]">
                Tell us your departure city, destination, travel dates, and how
                many passengers are flying. Our travel agents check live
                airlines, send you the best flight options and invoice, and
                deliver your e-ticket straight to your account.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={requestHref}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-navy text-paper text-[15px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                >
                  <Plane className="w-4 h-4" />
                  <span>Request a Flight Booking</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={contactEmailUrl}
                  className="inline-flex items-center gap-2 px-5 py-3.5 bg-surface border border-brass text-navy text-[15px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors"
                >
                  <Mail className="w-4 h-4 text-brass" />
                  <span>Contact Us</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
                <div className="aspect-[16/10] bg-paper-deep border-b border-stone-line overflow-hidden">
                  <img
                    src="/images/traveler-flight.jpg"
                    alt="Golden-hour view from an international flight window"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-4">
                  <h2 className="font-serif text-[23px] text-navy">
                    What We Book For You
                  </h2>
                  <ul className="space-y-3 text-[14.5px] text-navy">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-1" />
                      <span>One-way, round-trip, and multi-city international routes</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-1" />
                      <span>Economy, Premium Economy, Business &amp; First Class seats</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-1" />
                      <span>Solo travelers, families, and group trips</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-1" />
                      <span>Pay only after you approve the flight schedule &amp; price</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16">
          <h2 className="font-serif text-[30px] text-navy mb-8">
            How Booking a Flight Works
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <li className="p-6 bg-surface border border-stone-line rounded-[6px] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[13px] font-semibold text-burgundy">Step 1</span>
                <Calendar className="w-4 h-4 text-brass" />
              </div>
              <h3 className="font-serif text-[21px] text-navy">Send Your Trip Details</h3>
              <p className="text-[14px] text-ink-muted leading-relaxed">
                Pick where you are flying from, where you are going, your dates,
                cabin class, and any airline or baggage preferences.
              </p>
            </li>
            <li className="p-6 bg-surface border border-stone-line rounded-[6px] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[13px] font-semibold text-burgundy">Step 2</span>
                <Users className="w-4 h-4 text-brass" />
              </div>
              <h3 className="font-serif text-[21px] text-navy">Review Your Flight Quote</h3>
              <p className="text-[14px] text-ink-muted leading-relaxed">
                Our team finds the best available flights and posts the full
                schedule and invoice right inside your Santorini account.
              </p>
            </li>
            <li className="p-6 bg-surface border border-stone-line rounded-[6px] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[13px] font-semibold text-burgundy">Step 3</span>
                <Ticket className="w-4 h-4 text-brass" />
              </div>
              <h3 className="font-serif text-[21px] text-navy">Receive Your E-Ticket</h3>
              <p className="text-[14px] text-ink-muted leading-relaxed">
                Once payment is confirmed, we issue your ticket and upload your
                official boarding itinerary to your account.
              </p>
            </li>
          </ol>
        </section>
      </main>
      {!user && <SiteFooter />}
    </>
  );
}
