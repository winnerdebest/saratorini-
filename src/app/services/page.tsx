import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StatusStamp } from "@/components/StatusStamp";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ServiceCategory } from "@prisma/client";
import { Clock, FileText, Plane } from "lucide-react";

export const dynamic = "force-dynamic";

const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  PASSPORT: "Passport Services",
  VISA: "International Visas",
  CONCIERGE: "Private Concierge",
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCat =
    category && Object.values(ServiceCategory).includes(category.toUpperCase() as ServiceCategory)
      ? (category.toUpperCase() as ServiceCategory)
      : null;

  const [user, services] = await Promise.all([
    getCurrentUser(),
    prisma.service
      .findMany({
        where: {
          isActive: true,
          ...(activeCat ? { category: activeCat } : {}),
        },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        include: { _count: { select: { requirements: true } } },
      })
      .catch(() => []),
  ]);

  const flightHref = user
    ? "/portal/flights/new"
    : "/register?next=/portal/flights/new";

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-14">
        <div className="pb-8 border-b border-stone-line flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <h1 className="font-serif text-[38px] sm:text-[44px] leading-tight text-navy">
              Passport, Visa &amp; Travel Services
            </h1>
            <p className="text-[15.5px] text-ink-muted leading-relaxed">
              Choose the service you need to see what documents are required.
              You submit online, our team reviews everything first, and you only
              pay by invoice once checked.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/services"
              className={`px-3.5 py-2 text-[13.5px] font-medium rounded-[4px] border transition-colors ${
                !activeCat
                  ? "bg-navy text-paper border-navy"
                  : "bg-surface text-navy border-stone-line hover:border-brass"
              }`}
            >
              All Services
            </Link>
            {(Object.keys(CATEGORY_LABELS) as ServiceCategory[]).map((cat) => (
              <Link
                key={cat}
                href={`/services?category=${cat.toLowerCase()}`}
                className={`px-3.5 py-2 text-[13.5px] font-medium rounded-[4px] border transition-colors ${
                  activeCat === cat
                    ? "bg-navy text-paper border-navy"
                    : "bg-surface text-navy border-stone-line hover:border-brass"
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </Link>
            ))}
          </div>
        </div>

        <div className="divide-y divide-stone-line">
          {services.map((service) => (
            <article
              key={service.id}
              className="py-9 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center"
            >
              {service.showPassportVisual && service.passportVisualPath ? (
                <div className="lg:col-span-3">
                  <div className="rounded-[6px] overflow-hidden border border-stone-line bg-paper-deep aspect-[4/3]">
                    <img
                      src={service.passportVisualPath}
                      alt={service.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              ) : null}

              <div
                className={
                  service.showPassportVisual && service.passportVisualPath
                    ? "lg:col-span-6 space-y-2.5"
                    : "lg:col-span-9 space-y-2.5"
                }
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusStamp label={service.category} tone="navy" />
                  {service.isFeatured && (
                    <StatusStamp label="FEATURED DESK" tone="brass" />
                  )}
                </div>
                <h2 className="font-serif text-[26px] text-navy">
                  <Link
                    href={`/services/${service.slug}`}
                    className="hover:text-burgundy transition-colors"
                  >
                    {service.name}
                  </Link>
                </h2>
                <p className="text-[15px] text-ink-muted leading-relaxed max-w-[68ch]">
                  {service.summary}
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-[13.5px] text-navy">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-brass" />
                    {service.turnaroundLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-brass" />
                    {service._count.requirements} document{" "}
                    {service._count.requirements === 1 ? "requirement" : "requirements"}
                  </span>
                  <span className="text-ink-muted">{service.startingFeeNote}</span>
                </div>
              </div>

              <div className="lg:col-span-3 flex flex-wrap lg:flex-col gap-2.5 lg:items-end">
                <Link
                  href={`/services/${service.slug}`}
                  className="px-5 py-2.5 bg-navy text-paper text-[14px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors text-center"
                >
                  Checklist &amp; Details
                </Link>
                <Link
                  href={
                    user
                      ? `/portal/apply?service=${service.slug}`
                      : `/register?next=${encodeURIComponent(`/portal/apply?service=${service.slug}`)}`
                  }
                  className="px-5 py-2.5 border border-brass text-navy text-[14px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors text-center"
                >
                  Start Application
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Airline Booking Callout */}
        <section className="mt-10 p-7 sm:p-9 bg-surface border border-stone-line rounded-[6px] flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-navy font-serif text-[25px]">
              <Plane className="w-5 h-5 text-brass" />
              <h2>Need International Airline Bookings?</h2>
            </div>
            <p className="text-[14.5px] text-ink-muted leading-relaxed">
              Submit your origin, destination, travel dates, passengers, and
              preferred cabin inside our Airline Desk. Our agents confirm
              availability and post your proposed itinerary and invoice directly
              to your private client portal.
            </p>
          </div>
          <Link
            href={flightHref}
            className="px-6 py-3 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors shrink-0"
          >
            Request Flight Quote
          </Link>
        </section>
      </main>
      {!user && <SiteFooter />}
    </>
  );
}
