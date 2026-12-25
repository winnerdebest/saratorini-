import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { StatusStamp } from "@/components/StatusStamp";
import { UserAvatar } from "@/components/UserAvatar";
import { requireUser } from "@/lib/auth";
import { getAgencySettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import {
  FLIGHT_STATUS_META,
  buildMailtoUrl,
  formatDate,
} from "@/lib/format";
import { computeCombinedBilling } from "@/lib/billing";
import { Role } from "@prisma/client";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Mail,
  Plane,
  Receipt,
  Ticket,
} from "lucide-react";

export const dynamic = "force-dynamic";

const FLIGHT_STEPS = [
  { step: 1, label: "Requested" },
  { step: 2, label: "Sourcing Fares" },
  { step: 3, label: "Quote & Invoice" },
  { step: 4, label: "Approved / Paid" },
  { step: 5, label: "Ticketed" },
];

export default async function ClientFlightDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submitted?: string }>;
}) {
  const { id } = await params;
  const { submitted } = await searchParams;
  const [user, settings] = await Promise.all([
    requireUser(`/portal/flights/${id}`),
    getAgencySettings(),
  ]);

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

  if (!flight || (flight.userId !== user.id && user.role !== Role.ADMIN)) {
    notFound();
  }

  const [ownerApps, ownerFlights, ownerPkg] = await Promise.all([
    prisma.application.findMany({
      where: { userId: flight.userId },
      include: { service: true },
    }),
    prisma.flightBooking.findMany({ where: { userId: flight.userId } }),
    prisma.billingPackage.findUnique({ where: { userId: flight.userId } }),
  ]);

  const combined = computeCombinedBilling({
    applications: ownerApps.map((a) => ({
      id: a.id,
      trackingCode: a.trackingCode,
      title: a.service.name,
      status: a.status,
      invoiceAmount: a.invoiceAmount,
      invoiceCurrency: a.invoiceCurrency,
      invoiceReference: a.invoiceReference,
      invoiceUrl: a.invoiceUrl,
      paymentInstructions: a.paymentInstructions,
      showPassportVisual: a.service.showPassportVisual,
      passportVisualPath: a.service.passportVisualPath,
    })),
    flights: ownerFlights.map((f) => ({
      id: f.id,
      trackingCode: f.trackingCode,
      origin: f.origin,
      destination: f.destination,
      status: f.status,
      invoiceAmount: f.invoiceAmount,
      invoiceCurrency: f.invoiceCurrency,
      invoiceReference: f.invoiceReference,
      invoiceUrl: f.invoiceUrl,
      paymentInstructions: f.paymentInstructions,
    })),
    billingPackage: ownerPkg,
  });

  const meta = FLIGHT_STATUS_META[flight.status];
  const hasInvoice = Boolean(
    flight.invoiceAmount ||
      flight.invoiceReference ||
      flight.paymentInstructions ||
      flight.invoiceUrl
  );
  const isApproved =
    flight.status === "APPROVED" ||
    flight.status === "TICKETED" ||
    flight.status === "COMPLETED";
  const showApprovalPanel = Boolean(
    isApproved || flight.approvalNotes || flight.eticketUrl
  );
  const multiLegs = Array.isArray(flight.multiCityLegs)
    ? (flight.multiCityLegs as { origin?: string; destination?: string; date?: string }[])
    : [];

  const contactEmailUrl = buildMailtoUrl(
    settings.supportEmail,
    `Flight Request Inquiry: ${flight.trackingCode} (${flight.origin} to ${flight.destination})`,
    `Hello Santorini Travel Desk,\n\nI am checking in regarding flight booking ${flight.trackingCode}.`
  );

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Client Portal</span>
          </Link>

          <a
            href={contactEmailUrl}
            className="inline-flex items-center gap-2 px-4 py-2 text-[13.5px] font-medium border border-brass text-navy bg-surface rounded-[4px] hover:bg-brass-soft transition-colors"
          >
            <Mail className="w-4 h-4 text-brass" />
            <span>Contact Us</span>
          </a>
        </div>

        {submitted === "1" && (
          <div className="p-4 rounded-[4px] border border-verified/40 bg-verified-soft text-verified flex items-start gap-3 text-[14.5px]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <strong>Flight request received.</strong> Reference{" "}
              <span className="font-mono font-semibold">{flight.trackingCode}</span>{" "}
              is now with our airline desk. Sign back in anytime to review your
              proposed itinerary, official invoice, and issued e-ticket.
            </div>
          </div>
        )}

        {/* FLIGHT HEADER */}
        <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-1.5 bg-navy" />
          <div className="p-5 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-stone-subtle">
              <span className="font-mono text-[13px] font-semibold text-burgundy tracking-wider">
                FLIGHT · {flight.trackingCode}
              </span>
              <StatusStamp label={meta.stamp} tone={meta.tone} size="md" />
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
              <div className="space-y-1.5 min-w-0">
                <h1 className="font-serif text-[26px] sm:text-[34px] text-navy leading-tight">
                  {flight.origin} &rarr; {flight.destination}
                </h1>
                <p className="text-[14.5px] text-navy font-medium">
                  {flight.fullName}
                </p>
                <p className="text-[13.5px] text-ink-muted tabular-nums">
                  {flight.tripType.replace("_", " ")} ·{" "}
                  {flight.cabinClass.replace("_", " ")} · Departs{" "}
                  {formatDate(flight.departureDate)}
                  {flight.returnDate ? ` · Returns ${formatDate(flight.returnDate)}` : ""}
                </p>
              </div>
            </div>

            {flight.status !== "CANCELLED" && (
              <ol className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-5 border-t border-stone-subtle">
                {FLIGHT_STEPS.map((m) => {
                  const done = meta.step >= m.step;
                  const current = meta.step === m.step;
                  return (
                    <li key={m.step} className="flex items-center gap-2.5">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-semibold border shrink-0 ${
                          done
                            ? "bg-verified text-paper border-verified"
                            : "bg-paper text-ink-muted border-stone-line"
                        }`}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : m.step}
                      </span>
                      <span
                        className={`text-[13px] ${
                          current
                            ? "font-semibold text-navy"
                            : done
                            ? "text-navy/85"
                            : "text-ink-muted"
                        }`}
                      >
                        {m.label}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            {flight.publicStatusNote && (
              <div className="p-4 bg-paper border border-stone-line rounded-[4px] text-[14.5px] text-navy leading-relaxed">
                <p className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-1">
                  Airline Desk Update
                </p>
                <p>{flight.publicStatusNote}</p>
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            {/* OFFICIAL APPROVAL & E-TICKET PANEL */}
            {showApprovalPanel && (
              <section className="bg-verified-soft border border-verified/40 rounded-[6px] p-6 sm:p-7 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-verified">
                    {flight.eticketUrl ? (
                      <Ticket className="w-5 h-5" />
                    ) : (
                      <FileCheck2 className="w-5 h-5" />
                    )}
                    <h2 className="font-serif text-[24px] text-navy">
                      {flight.eticketUrl
                        ? "Congratulations! Your Flight Ticket Is Ready"
                        : "Congratulations! Your Flight Has Been Approved"}
                    </h2>
                  </div>
                  {flight.approvedAt && (
                    <span className="font-mono text-[12px] text-verified">
                      Approved {formatDate(flight.approvedAt)}
                    </span>
                  )}
                </div>

                {flight.approvalNotes ? (
                  <p className="text-[14.5px] text-navy leading-relaxed whitespace-pre-line">
                    {flight.approvalNotes}
                  </p>
                ) : (
                  <p className="text-[14.5px] text-navy leading-relaxed">
                    Your flight booking has been approved by the Santorini
                    travel team. Once your invoice is settled, your official
                    e-ticket will appear right here.
                  </p>
                )}

                {flight.eticketUrl && (
                  <div className="pt-1">
                    <a
                      href={flight.eticketUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-verified text-paper text-[14px] font-medium rounded-[4px] hover:opacity-95 transition-opacity"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open E-Ticket &amp; Boarding Itinerary</span>
                    </a>
                  </div>
                )}
              </section>
            )}

            {/* PROPOSED ITINERARY */}
            {flight.proposedItinerary && (
              <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
                <div className="px-6 py-4 bg-paper-deep border-b border-stone-line flex items-center gap-2">
                  <Plane className="w-4 h-4 text-brass" />
                  <h2 className="font-serif text-[22px] text-navy">
                    Proposed Flight Itinerary
                  </h2>
                </div>
                <div className="p-6 text-[14.5px] text-navy leading-relaxed whitespace-pre-line font-sans">
                  {flight.proposedItinerary}
                </div>
              </section>
            )}

            {/* SUBMITTED REQUEST DETAILS */}
            <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
              <div className="px-6 py-4 bg-paper-deep border-b border-stone-line">
                <h2 className="font-serif text-[22px] text-navy">
                  Requested Travel Details
                </h2>
              </div>
              <dl className="divide-y divide-stone-subtle text-[14.5px]">
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Route</dt>
                  <dd className="sm:col-span-2 font-medium text-navy">
                    {flight.origin} &rarr; {flight.destination}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Dates</dt>
                  <dd className="sm:col-span-2 text-navy tabular-nums">
                    Departure: {formatDate(flight.departureDate)}
                    {flight.returnDate ? ` · Return: ${formatDate(flight.returnDate)}` : ""}
                    {flight.isFlexibleDates ? " (Flexible ±2 days)" : ""}
                  </dd>
                </div>
                {multiLegs.length > 0 && (
                  <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Additional Legs</dt>
                    <dd className="sm:col-span-2 space-y-1 text-navy">
                      {multiLegs.map((leg, i) => (
                        <div key={i}>
                          {leg.origin} &rarr; {leg.destination}{" "}
                          {leg.date ? `(${leg.date})` : ""}
                        </div>
                      ))}
                    </dd>
                  </div>
                )}
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Passengers &amp; Cabin</dt>
                  <dd className="sm:col-span-2 text-navy">
                    {flight.adults} Adult(s)
                    {flight.children ? `, ${flight.children} Child(ren)` : ""}
                    {flight.infants ? `, ${flight.infants} Infant(s)` : ""} ·{" "}
                    {flight.cabinClass.replace("_", " ")}
                  </dd>
                </div>
                {flight.preferredAirline && (
                  <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Preferred Airline</dt>
                    <dd className="sm:col-span-2 text-navy">{flight.preferredAirline}</dd>
                  </div>
                )}
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Lead Traveler</dt>
                  <dd className="sm:col-span-2 text-navy">
                    {flight.fullName} · {flight.email} · {flight.phone}
                  </dd>
                </div>
                {flight.specialRequests && (
                  <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Special Requests</dt>
                    <dd className="sm:col-span-2 text-navy whitespace-pre-line">
                      {flight.specialRequests}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          {/* RIGHT SIDEBAR: FARE INVOICE */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
              <div className="h-1.5 bg-brass" />
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-navy">
                  <Receipt className="w-5 h-5 text-brass" />
                  <h2 className="font-serif text-[23px]">Fare Quote &amp; Invoice</h2>
                </div>

                {hasInvoice ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-brass-soft border border-brass/50 rounded-[4px] space-y-1">
                      {flight.invoiceReference && (
                        <p className="font-mono text-[12px] text-[#73571E]">
                          REF · {flight.invoiceReference}
                        </p>
                      )}
                      {flight.invoiceAmount && (
                        <p className="font-mono text-[26px] font-semibold text-navy tabular-nums">
                          {flight.invoiceCurrency} {flight.invoiceAmount}
                        </p>
                      )}
                      <p className="text-[12.5px] text-[#6D5118] pt-1">
                        Covers your confirmed international flight ticket.
                      </p>
                    </div>
                    {flight.paymentInstructions && (
                      <p className="text-[14px] text-navy leading-relaxed whitespace-pre-line">
                        {flight.paymentInstructions}
                      </p>
                    )}
                    {flight.invoiceUrl && (
                      <a
                        href={flight.invoiceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-navy text-paper text-[14px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open Fare Invoice</span>
                      </a>
                    )}
                    <a
                      href={buildMailtoUrl(
                        settings.supportEmail,
                        `Flight Payment Confirmation: ${flight.trackingCode}${
                          flight.invoiceReference ? ` (${flight.invoiceReference})` : ""
                        }`,
                        `Hello Santorini Desk,\n\nI am writing regarding payment for flight booking ${flight.trackingCode}.`
                      )}
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-brass text-navy text-[13.5px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors"
                    >
                      <Mail className="w-4 h-4 text-brass" />
                      <span>Contact Us About Payment</span>
                    </a>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-[14px] text-ink-muted leading-relaxed">
                      Our airline specialists are sourcing optimal fare options
                      for your itinerary. Your quote and official invoice will
                      appear here once ready.
                    </p>
                    <a
                      href={contactEmailUrl}
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-brass text-navy text-[13.5px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors"
                    >
                      <Mail className="w-4 h-4 text-brass" />
                      <span>Contact Us</span>
                    </a>
                  </div>
                )}

                {combined.items.length > 1 && combined.finalTotalDisplay && (
                  <div className="pt-4 border-t border-stone-subtle space-y-2">
                    <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
                      Combined Package Total
                    </p>
                    <p className="font-mono text-[20px] font-semibold text-navy tabular-nums">
                      {combined.currency} {combined.finalTotalDisplay}
                    </p>
                    <p className="text-[12.5px] text-ink-muted">
                      Includes your passport &amp; flight items together.
                    </p>
                    <Link
                      href="/portal"
                      className="inline-block text-[13.5px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy"
                    >
                      View combined package invoice
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </>
  );
}
