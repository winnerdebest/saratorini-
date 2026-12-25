import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminNav } from "@/components/AdminNav";
import { UserAvatar } from "@/components/UserAvatar";
import { StatusStamp } from "@/components/StatusStamp";
import { AdminFlightReviewForm } from "@/components/AdminFlightControls";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  FLIGHT_STATUS_META,
  buildMailtoUrl,
  formatDate,
} from "@/lib/format";
import { ArrowLeft, ExternalLink, Mail } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminFlightDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  const flight = await prisma.flightBooking.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          avatarStorageKey: true,
          updatedAt: true,
        },
      },
    },
  });

  if (!flight) {
    notFound();
  }

  const meta = FLIGHT_STATUS_META[flight.status];
  const multiLegs = Array.isArray(flight.multiCityLegs)
    ? (flight.multiCityLegs as { origin?: string; destination?: string; date?: string }[])
    : [];

  const emailTravelerUrl = buildMailtoUrl(
    flight.email,
    `Santorini Flight Booking Update: ${flight.trackingCode} (${flight.origin} to ${flight.destination})`,
    `Hello ${flight.fullName},\n\nThis is an update from Santorini Passport & Travel Agency regarding your flight request ${flight.trackingCode}.`
  );

  return (
    <>
      <SiteHeader user={admin} />
      <AdminNav active="queue" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/admin?tab=flights"
            className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Airline Queue</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/admin/clients/${flight.user.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium bg-navy text-paper rounded-[4px] hover:bg-navy-hover transition-colors"
            >
              <span>Combined Package Desk</span>
            </Link>
            <Link
              href={`/portal/flights/${flight.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium border border-stone-line bg-surface text-navy rounded-[4px] hover:border-navy"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Client View</span>
            </Link>
            <a
              href={emailTravelerUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium border border-brass bg-brass-soft text-[#73571E] rounded-[4px] hover:bg-brass hover:text-paper transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Email Traveler</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
              <div className="h-1.5 bg-navy" />
              <div className="p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-subtle">
                  <span className="font-mono text-[13px] font-semibold text-burgundy">
                    {flight.trackingCode}
                  </span>
                  <StatusStamp label={meta.stamp} tone={meta.tone} />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <UserAvatar
                    userId={flight.user.id}
                    fullName={flight.fullName}
                    hasAvatar={Boolean(flight.user.avatarStorageKey)}
                    cacheKey={flight.user.updatedAt}
                    size="portrait"
                    variant="portrait"
                  />
                  <div className="space-y-1 min-w-0">
                    <h1 className="font-serif text-[26px] sm:text-[28px] text-navy leading-tight">
                      {flight.origin} &rarr; {flight.destination}
                    </h1>
                    <p className="text-[14px] text-ink-muted">
                      {flight.fullName} · {flight.cabinClass.replace("_", " ")}
                    </p>
                  </div>
                </div>

                <dl className="divide-y divide-stone-subtle text-[14px] border-t border-stone-subtle">
                  <div className="py-3 grid grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Trip Type</dt>
                    <dd className="col-span-2 text-navy">
                      {flight.tripType.replace("_", " ")}
                      {flight.isFlexibleDates ? " (Flexible ±2 days)" : ""}
                    </dd>
                  </div>
                  <div className="py-3 grid grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Travel Dates</dt>
                    <dd className="col-span-2 text-navy tabular-nums">
                      Departure: {formatDate(flight.departureDate)}
                      {flight.returnDate ? ` · Return: ${formatDate(flight.returnDate)}` : ""}
                    </dd>
                  </div>
                  {multiLegs.length > 0 && (
                    <div className="py-3 grid grid-cols-3 gap-2">
                      <dt className="text-ink-muted">Additional Legs</dt>
                      <dd className="col-span-2 space-y-1 text-navy">
                        {multiLegs.map((l, i) => (
                          <div key={i}>
                            {l.origin} &rarr; {l.destination} {l.date ? `(${l.date})` : ""}
                          </div>
                        ))}
                      </dd>
                    </div>
                  )}
                  <div className="py-3 grid grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Passengers</dt>
                    <dd className="col-span-2 text-navy">
                      {flight.adults} Adult(s), {flight.children} Child(ren),{" "}
                      {flight.infants} Infant(s)
                    </dd>
                  </div>
                  <div className="py-3 grid grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Contact</dt>
                    <dd className="col-span-2 text-navy">
                      {flight.email} · {flight.phone}
                    </dd>
                  </div>
                  {flight.passportCountry && (
                    <div className="py-3 grid grid-cols-3 gap-2">
                      <dt className="text-ink-muted">Passport Country</dt>
                      <dd className="col-span-2 text-navy">{flight.passportCountry}</dd>
                    </div>
                  )}
                  {flight.preferredAirline && (
                    <div className="py-3 grid grid-cols-3 gap-2">
                      <dt className="text-ink-muted">Preferred Airline</dt>
                      <dd className="col-span-2 text-navy">{flight.preferredAirline}</dd>
                    </div>
                  )}
                  {flight.specialRequests && (
                    <div className="py-3 grid grid-cols-3 gap-2">
                      <dt className="text-ink-muted">Special Requests</dt>
                      <dd className="col-span-2 text-navy whitespace-pre-line">
                        {flight.specialRequests}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <AdminFlightReviewForm
              flight={{
                id: flight.id,
                trackingCode: flight.trackingCode,
                status: flight.status,
                publicStatusNote: flight.publicStatusNote,
                proposedItinerary: flight.proposedItinerary,
                invoiceReference: flight.invoiceReference,
                invoiceAmount: flight.invoiceAmount,
                invoiceCurrency: flight.invoiceCurrency,
                invoiceUrl: flight.invoiceUrl,
                paymentInstructions: flight.paymentInstructions,
                approvalNotes: flight.approvalNotes,
                eticketUrl: flight.eticketUrl,
                internalNotes: flight.internalNotes,
              }}
            />
          </div>
        </div>
      </main>
    </>
  );
}
