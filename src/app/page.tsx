import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StatusStamp } from "@/components/StatusStamp";
import { HeroQuickBar } from "@/components/HeroQuickBar";
import { DestinationsCarousel } from "@/components/DestinationsCarousel";
import { ScrollReveal } from "@/components/ScrollReveal";
import { getCurrentUser } from "@/lib/auth";
import { getAgencySettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { buildMailtoUrl } from "@/lib/format";
import { CheckCircle2, Mail, Clock, Plane } from "lucide-react";

export const dynamic = "force-dynamic";

const DESTINATIONS = [
  {
    city: "Santorini & Greece",
    subtitle: "Santorini Passport and Aegean flights",
    image: "/images/dest-santorini.jpg",
    actionLabel: "Apply for Santorini Passport",
    loggedInHref: "/portal/apply?service=santorini-passport",
    loggedOutHref: "/register?next=/portal/apply?service=santorini-passport",
  },
  {
    city: "London, UK",
    subtitle: "UK visa filings and direct flights",
    image: "/images/dest-london.jpg",
    actionLabel: "Request flight or visa",
    loggedInHref: "/portal/flights/new?destination=London%20(LHR)",
    loggedOutHref:
      "/register?next=/portal/flights/new%3Fdestination%3DLondon%2520(LHR)",
  },
  {
    city: "Dubai, UAE",
    subtitle: "UAE visas and Business Class fares",
    image: "/images/dest-dubai.jpg",
    actionLabel: "Request flight or visa",
    loggedInHref: "/portal/flights/new?destination=Dubai%20(DXB)",
    loggedOutHref:
      "/register?next=/portal/flights/new%3Fdestination%3DDubai%2520(DXB)",
  },
  {
    city: "Paris & Europe",
    subtitle: "Schengen visas and multi-city routes",
    image: "/images/dest-paris.jpg",
    actionLabel: "Request flight or visa",
    loggedInHref: "/portal/flights/new?destination=Paris%20(CDG)",
    loggedOutHref:
      "/register?next=/portal/flights/new%3Fdestination%3DParis%2520(CDG)",
  },
];

export default async function HomePage() {
  const [user, settings, services] = await Promise.all([
    getCurrentUser(),
    getAgencySettings(),
    prisma.service
      .findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: { _count: { select: { requirements: true } } },
      })
      .catch(() => []),
  ]);

  const contactEmailUrl = buildMailtoUrl(
    settings.supportEmail,
    "Santorini Passport & Travel Inquiry",
    "Hello Santorini Passport & Travel Agency,\n\nI have a question about starting an application."
  );

  const passportApplyHref = user
    ? "/portal/apply?service=santorini-passport"
    : "/register?next=/portal/apply?service=santorini-passport";
  const flightRequestHref = user
    ? "/portal/flights/new"
    : "/register?next=/portal/flights/new";

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1">
        {/* 1. CINEMATIC FULL-BLEED SANTORINI HERO */}
        <section className="relative bg-navy overflow-hidden">
          <img
            src="/images/hero-santorini.jpg"
            alt="Santorini cliffside overlooking the Aegean Sea at twilight"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b sm:bg-gradient-to-r from-[#0B1528]/92 via-[#0E1B33]/75 to-[#0E1B33]/40"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B1528]/95 via-transparent to-[#0B1528]/30"
          />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-8 pt-10 sm:pt-20 pb-10 sm:pb-20 space-y-7 sm:space-y-12">
            <div className="max-w-2xl space-y-4 sm:space-y-6">
              <h1 className="font-serif text-[34px] sm:text-[56px] leading-[1.06] tracking-[-0.02em] text-paper animate-hero-reveal">
                Passports, travel visas, and flights sorted before takeoff.
              </h1>

              <p className="text-[15.5px] sm:text-[17px] leading-[1.6] text-paper/85 max-w-[52ch] animate-hero-delay-1">
                Submit your Santorini Passport application, international visa
                documents, or flight request online. Our agents review your file
                first and issue an invoice only when everything is ready.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-x-6 text-[13.5px] text-paper/90 pt-1 animate-hero-delay-1">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brass-light shrink-0" />
                  No upfront payment before review
                </span>
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brass-light shrink-0" />
                  Track approvals live in your account
                </span>
              </div>
            </div>

            <div className="animate-hero-delay-2">
              <HeroQuickBar isLoggedIn={Boolean(user)} />
            </div>
          </div>
        </section>

        {/* 2. DESTINATIONS: HORIZONTAL SNAP-SCROLL ON MOBILE, 4-COL GRID ON DESKTOP */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-7 sm:space-y-9">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-serif text-[30px] sm:text-[38px] text-navy leading-tight">
                Popular destinations we handle
              </h2>
              <p className="text-[15px] sm:text-[15.5px] text-ink-muted leading-relaxed">
                Pick a destination to start a Santorini Passport application,
                check visa requirements, or request international flight quotes.
              </p>
            </div>
            <Link
              href="/flights"
              className="text-[14.5px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy shrink-0"
            >
              Explore international flights
            </Link>
          </div>

          <DestinationsCarousel
            items={DESTINATIONS.map((d) => ({
              city: d.city,
              subtitle: d.subtitle,
              image: d.image,
              actionLabel: d.actionLabel,
              href: user ? d.loggedInHref : d.loggedOutHref,
            }))}
          />
        </section>

        {/* 3. DEEP NAVY SPOTLIGHT: SANTORINI PASSPORT (UNOBSTRUCTED PHOTO) */}
        <section className="bg-navy text-paper border-y border-navy">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2 className="font-serif text-[32px] sm:text-[44px] leading-[1.08] text-paper">
                Applying for a Santorini Passport? Start online in minutes.
              </h2>

              <p className="text-[15.5px] sm:text-[16px] leading-[1.68] text-paper/85 max-w-[54ch]">
                Upload your portrait photo and identification inside your
                private account. Our desk checks every page for compliance,
                sends your invoice once approved for filing, and posts live
                progress updates until dispatch.
              </p>

              <ul className="space-y-3 text-[14.5px] text-paper/90 pt-1">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brass-light shrink-0 mt-1" />
                  <span>Guided four-step upload from phone or laptop</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brass-light shrink-0 mt-1" />
                  <span>Full document verification before any invoice is sent</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-brass-light shrink-0 mt-1" />
                  <span>Log back in anytime for approval and delivery details</span>
                </li>
              </ul>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href={passportApplyHref}
                  className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 bg-paper text-navy text-[15px] font-semibold rounded-[4px] hover:bg-paper-deep transition-colors"
                >
                  Apply for Santorini Passport
                </Link>
                <Link
                  href="/services/santorini-passport"
                  className="min-h-[48px] inline-flex items-center justify-center px-5 py-3 border border-brass-light/70 text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-paper/10 transition-colors"
                >
                  View Document Checklist
                </Link>
              </div>
            </div>

            <ScrollReveal className="lg:col-span-6">
              <figure className="rounded-[6px] overflow-hidden border border-paper/15 bg-[#13233F] max-w-[480px] mx-auto">
                <img
                  src="/images/santorini-passport.jpg"
                  alt="Santorini Passport"
                  className="w-full h-full object-cover object-center aspect-[4/4.4]"
                />
                <figcaption className="px-5 py-4 flex flex-wrap items-center justify-between gap-3 border-t border-paper/15">
                  <div>
                    <p className="text-[14.5px] text-paper font-medium">
                      Santorini Passport Desk
                    </p>
                    <p className="text-[13px] text-paper/75">
                      5 to 10 business days, express handling available
                    </p>
                  </div>
                  <span className="font-mono text-[11.5px] uppercase tracking-[0.07em] px-2.5 py-1 rounded-[3px] bg-verified text-paper font-semibold">
                    Verified &amp; Tracked
                  </span>
                </figcaption>
              </figure>
            </ScrollReveal>
          </div>
        </section>

        {/* 4. AVIATION LIFESTYLE SECTION: INTERNATIONAL FLIGHT BOOKINGS */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <ScrollReveal className="lg:col-span-6 order-2 lg:order-1">
            <div className="rounded-[6px] overflow-hidden border border-stone-line">
              <img
                src="/images/traveler-flight.jpg"
                alt="Airplane window overlooking golden-hour clouds with a navy leather passport holder"
                className="w-full h-full object-cover aspect-[4/3]"
              />
            </div>
          </ScrollReveal>

          <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
            <h2 className="font-serif text-[32px] sm:text-[40px] leading-[1.1] text-navy">
              International flights booked around your schedule.
            </h2>

            <p className="text-[15.5px] leading-[1.68] text-ink-muted">
              Tell us where you are departing from, where you are heading, and
              how many passengers are flying. Our travel agents source optimal
              airline itineraries and post your quote, invoice, and e-ticket
              directly inside your Santorini account.
            </p>

            <dl className="grid grid-cols-2 gap-6 pt-4 border-t border-stone-line">
              <div>
                <dt className="text-[14.5px] font-semibold text-navy">
                  All Global Routes
                </dt>
                <dd className="text-[13.5px] text-ink-muted mt-1">
                  One-way, round-trip, and multi-city trips
                </dd>
              </div>
              <div>
                <dt className="text-[14.5px] font-semibold text-navy">
                  Every Cabin Class
                </dt>
                <dd className="text-[13.5px] text-ink-muted mt-1">
                  Economy through Business and First Class
                </dd>
              </div>
            </dl>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 pt-2">
              <Link
                href={flightRequestHref}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-navy text-paper text-[15px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
              >
                <Plane className="w-4 h-4" />
                <span>Request a Flight Quote</span>
              </Link>
              <Link
                href="/flights"
                className="text-center sm:text-left py-2 text-[14.5px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy"
              >
                How flight booking works
              </Link>
            </div>
          </div>
        </section>

        {/* 5. HOW IT WORKS: FLAT ARCHITECTURAL SEQUENCE + SINGLE-LAYER PORTAL PREVIEW */}
        <section
          id="how-it-works"
          className="bg-surface border-y border-stone-line scroll-mt-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-14">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-serif text-[32px] sm:text-[36px] text-navy leading-tight">
                From upload to approval in four steps
              </h2>
              <p className="text-[15.5px] text-ink-muted">
                Everything stays organized inside your personal Santorini
                account from first upload to final confirmation.
              </p>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <li className="pt-5 border-t border-navy space-y-2">
                <span className="font-mono text-[13px] font-semibold text-burgundy">
                  01
                </span>
                <h3 className="font-serif text-[22px] text-navy">
                  Create your account
                </h3>
                <p className="text-[14.5px] text-ink-muted leading-relaxed">
                  Sign up in under a minute and add your portrait photo so your
                  records remain private.
                </p>
              </li>

              <li className="pt-5 border-t border-stone-line space-y-2">
                <span className="font-mono text-[13px] font-semibold text-burgundy">
                  02
                </span>
                <h3 className="font-serif text-[22px] text-navy">
                  Submit details &amp; docs
                </h3>
                <p className="text-[14.5px] text-ink-muted leading-relaxed">
                  Fill out a short passport, visa, or flight form and upload
                  your supporting identification files.
                </p>
              </li>

              <li className="pt-5 border-t border-stone-line space-y-2">
                <span className="font-mono text-[13px] font-semibold text-burgundy">
                  03
                </span>
                <h3 className="font-serif text-[22px] text-navy">
                  Review &amp; invoice
                </h3>
                <p className="text-[14.5px] text-ink-muted leading-relaxed">
                  Our specialists check your documents first, then send your
                  official invoice to your email and your portal.
                </p>
              </li>

              <li className="pt-5 border-t border-stone-line space-y-2">
                <span className="font-mono text-[13px] font-semibold text-verified">
                  04
                </span>
                <h3 className="font-serif text-[22px] text-navy">
                  Log in for approval
                </h3>
                <p className="text-[14.5px] text-ink-muted leading-relaxed">
                  Sign back in anytime to view your approval stamp, dispatch
                  instructions, or airline e-ticket.
                </p>
              </li>
            </ol>

            {/* FLATTENED SINGLE-LAYER PORTAL PREVIEW (NO NESTED CARDS) */}
            <div className="pt-10 border-t border-stone-line grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-5 space-y-3">
                <h3 className="font-serif text-[28px] text-navy leading-snug">
                  One private dashboard for every status update
                </h3>
                <p className="text-[15px] text-ink-muted leading-relaxed">
                  When your file is reviewed or approved, sign in to see
                  verified documents, exact payment instructions, and clear next
                  steps without chasing emails.
                </p>
                <div className="pt-1">
                  <Link
                    href={user ? "/portal" : "/login"}
                    className="inline-block text-[14.5px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy"
                  >
                    {user ? "Open your live portal" : "Returning client? Log in here"}
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 border border-stone-line rounded-[6px] overflow-hidden bg-paper">
                <div className="px-5 py-3.5 bg-navy text-paper flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[12px] tracking-wider">
                    SAMPLE PORTAL VIEW · FILE SNT-PAS-4091
                  </span>
                  <span className="font-mono text-[11.5px] bg-verified text-paper px-2.5 py-0.5 rounded-[3px] font-semibold">
                    APPROVED
                  </span>
                </div>

                <dl className="divide-y divide-stone-line text-[14px]">
                  <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <dt className="text-ink-muted">Application</dt>
                    <dd className="font-medium text-navy">
                      Santorini Passport Application
                    </dd>
                  </div>
                  <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <dt className="text-ink-muted">Document Audit</dt>
                    <dd className="font-medium text-verified">
                      Portrait &amp; photo ID verified by specialist
                    </dd>
                  </div>
                  <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1 bg-brass-soft/60">
                    <dt className="text-[#6D5118] font-medium">
                      Official Invoice (Post-Review)
                    </dt>
                    <dd className="font-mono font-semibold text-navy tabular-nums">
                      USD 650.00
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* 6. LIVE DATABASE-DRIVEN SERVICES DIRECTORY */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 sm:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-line">
            <div className="space-y-1.5">
              <h2 className="font-serif text-[30px] sm:text-[34px] text-navy leading-tight">
                All passport and visa services
              </h2>
              <p className="text-[15px] text-ink-muted">
                Open any service to review required documents before you start.
              </p>
            </div>
            <Link
              href="/services"
              className="text-[14px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy shrink-0"
            >
              Browse full catalog
            </Link>
          </div>

          <div className="divide-y divide-stone-line border-b border-stone-line">
            {services.map((service) => (
              <div
                key={service.id}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
              >
                <div className="md:col-span-7 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/services/${service.slug}`}
                      className="font-serif text-[22px] text-navy hover:text-burgundy transition-colors"
                    >
                      {service.name}
                    </Link>
                    {service.showPassportVisual && (
                      <StatusStamp label="Most Popular" tone="brass" />
                    )}
                  </div>
                  <p className="text-[14.5px] text-ink-muted leading-relaxed max-w-[62ch]">
                    {service.summary}
                  </p>
                </div>

                <div className="md:col-span-3 space-y-0.5 text-[13.5px]">
                  <div className="flex items-center gap-1.5 text-navy font-medium tabular-nums">
                    <Clock className="w-4 h-4 text-brass shrink-0" />
                    <span>{service.turnaroundLabel}</span>
                  </div>
                  <p className="text-ink-muted">
                    {service._count.requirements} checklist{" "}
                    {service._count.requirements === 1 ? "item" : "items"}
                  </p>
                </div>

                <div className="md:col-span-2 flex md:justify-end">
                  <Link
                    href={`/services/${service.slug}`}
                    className="w-full md:w-auto min-h-[44px] inline-flex items-center justify-center px-4 py-2 text-[14px] font-medium border border-navy text-navy rounded-[4px] hover:bg-navy hover:text-paper transition-colors"
                  >
                    See Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. CLOSING CONTACT & START BANNER */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 pb-16">
          <div className="relative rounded-[6px] overflow-hidden bg-navy text-paper">
            <img
              src="/images/dest-santorini.jpg"
              alt="Santorini coastline at dusk"
              className="absolute inset-0 w-full h-full object-cover opacity-20"
            />
            <div className="relative px-6 sm:px-12 py-10 sm:py-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-7">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-serif text-[28px] sm:text-[34px] leading-tight">
                  Ready to apply, or want to ask a quick question first?
                </h2>
                <p className="text-[15px] sm:text-[15.5px] text-paper/85 leading-relaxed">
                  Contact our team or create your account right now. Nothing is
                  charged until we review your submitted documents.
                </p>
              </div>

              <div className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <Link
                  href={passportApplyHref}
                  className="min-h-[48px] inline-flex items-center justify-center px-6 py-3 bg-paper text-navy text-[15px] font-semibold rounded-[4px] hover:bg-paper-deep transition-colors"
                >
                  Get Started Now
                </Link>
                <a
                  href={contactEmailUrl}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 border border-brass-light/80 bg-navy/60 text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-paper/10 transition-colors"
                >
                  <Mail className="w-4 h-4 text-brass-light" />
                  <span>Contact Us</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      {!user && <SiteFooter />}
    </>
  );
}
