import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { StatusStamp } from "@/components/StatusStamp";
import { UserAvatar } from "@/components/UserAvatar";
import {
  DossierProgressRail,
  FLIGHT_MILESTONES,
} from "@/components/DossierProgressRail";
import { PortalDeskFooter } from "@/components/PortalDeskFooter";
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
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Mail,
  Plane,
  Receipt,
  Ticket,
} from "lucide-react";

export const dynamic = "force-dynamic";

function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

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
    ? (flight.multiCityLegs as {
        origin?: string;
        destination?: string;
        date?: string;
      }[])
    : [];

  const contactEmailUrl = buildMailtoUrl(
    settings.supportEmail,
    `Flight Request Inquiry: ${flight.trackingCode} (${flight.origin} to ${flight.destination})`,
    `Hello Santorini Travel Desk,\n\nI am checking in regarding flight booking ${flight.trackingCode}.`
  );

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 pb-16 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 text-[14px] font-medium text-ink-muted hover:text-navy transition-colors"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Back to Client Portal</span>
          </Link>

          <a
            href={contactEmailUrl}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 text-[13.5px] font-medium border border-stone-line text-navy bg-surface rounded-[6px] hover:border-brass hover:bg-brass-soft/50 transition-colors"
          >
            <Mail className="w-4 h-4 text-brass shrink-0" />
            <span>Contact Us</span>
          </a>
        </div>

        {submitted === "1" && (
          <div className="p-4 sm:p-5 rounded-[8px] ring-1 ring-inset ring-verified/30 bg-verified-soft text-[#154C3C] flex items-start gap-3 text-[14.5px] animate-notice-in">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-verified" />
            <div className="leading-relaxed">
              <strong className="font-semibold">
                Flight request received.
              </strong>{" "}
              Reference{" "}
              <span className="font-mono font-semibold">
                {flight.trackingCode}
              </span>{" "}
              is now with our airline desk. Sign back in anytime to review your
              proposed itinerary, official invoice, and issued e-ticket.
            </div>
          </div>
        )}

        {/* FLIGHT ITINERARY HEADER FOLIO */}
        <section className="bg-surface rounded-[10px] overflow-hidden folio-shadow">
          <div className="px-4 sm:px-8 py-3 sm:py-3.5 bg-navy text-paper security-watermark-dark border-b border-brass/40 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-[12.5px] font-medium tracking-[0.03em] text-paper/90">
              <Plane className="w-4 h-4 text-brass-light shrink-0" />
              <span>Airline Itinerary File</span>
            </div>
            <span className="font-mono text-[12.5px] font-semibold tracking-[0.06em] text-brass-light">
              FLIGHT {flight.trackingCode}
            </span>
          </div>

          <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5">
              <div className="flex flex-row items-center gap-4 sm:gap-5 min-w-0">
                <UserAvatar
                  userId={flight.user.id}
                  fullName={flight.fullName}
                  hasAvatar={Boolean(flight.user.avatarStorageKey)}
                  cacheKey={flight.user.updatedAt}
                  size="portrait"
                  variant="portrait"
                />
                <div className="space-y-1 sm:space-y-1.5 min-w-0">
                  <h1 className="font-serif text-[22px] sm:text-[34px] tracking-[-0.02em] text-navy leading-[1.15] flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                    <span>{flight.origin}</span>
                    <Plane
                      aria-hidden="true"
                      className="w-4 h-4 sm:w-5 sm:h-5 text-brass shrink-0"
                    />
                    <span>{flight.destination}</span>
                  </h1>
                  <p className="text-[14.5px] sm:text-[15px] text-navy font-medium">
                    {flight.fullName}
                  </p>
                  <p className="text-[13px] sm:text-[13.5px] text-ink-muted tabular-nums">
                    {formatEnumLabel(flight.tripType)} ·{" "}
                    {formatEnumLabel(flight.cabinClass)} · Departs{" "}
                    {formatDate(flight.departureDate)}
                    {flight.returnDate
                      ? ` · Returns ${formatDate(flight.returnDate)}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="self-start sm:self-center shrink-0">
                <StatusStamp label={meta.stamp} tone={meta.tone} size="md" />
              </div>
            </div>

            {flight.status !== "CANCELLED" && (
              <div className="pt-5 border-t border-stone-subtle">
                <DossierProgressRail
                  milestones={FLIGHT_MILESTONES}
                  currentStep={meta.step}
                  variant="detailed"
                />
              </div>
            )}

            {flight.publicStatusNote && (
              <div className="p-4 sm:p-5 bg-paper rounded-[6px] ring-1 ring-inset ring-stone-line/80 text-[14.5px] text-navy leading-relaxed space-y-1">
                <p className="text-[12px] font-semibold text-ink-muted">
                  Airline Desk Update
                </p>
                <p className="max-w-[72ch]">{flight.publicStatusNote}</p>
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-8">
            {/* OFFICIAL APPROVAL & E-TICKET PANEL */}
            {showApprovalPanel && (
              <section className="bg-verified-soft/80 ring-1 ring-inset ring-verified/25 rounded-[8px] p-6 sm:p-7 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-[#154C3C]">
                    {flight.eticketUrl ? (
                      <Ticket className="w-5 h-5 shrink-0" />
                    ) : (
                      <FileCheck2 className="w-5 h-5 shrink-0" />
                    )}
                    <h2 className="font-serif text-[24px] tracking-[-0.015em] text-navy">
                      {flight.eticketUrl
                        ? "Congratulations! Your Flight Ticket Is Ready"
                        : "Congratulations! Your Flight Has Been Approved"}
                    </h2>
                  </div>
                  {flight.approvedAt && (
                    <span className="font-mono text-[12px] text-[#154C3C] tabular-nums">
                      Approved {formatDate(flight.approvedAt)}
                    </span>
                  )}
                </div>

                {flight.approvalNotes ? (
                  <p className="text-[14.5px] text-navy leading-[1.65] whitespace-pre-line max-w-[68ch]">
                    {flight.approvalNotes}
                  </p>
                ) : (
                  <p className="text-[14.5px] text-navy leading-[1.65] max-w-[68ch]">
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
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-verified text-paper text-[14px] font-medium rounded-[6px] hover:opacity-95 transition-opacity"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" />
                      <span>Open E-Ticket &amp; Boarding Itinerary</span>
                    </a>
                  </div>
                )}
              </section>
            )}

            {/* PROPOSED ITINERARY */}
            {flight.proposedItinerary && (
              <section className="bg-surface border border-stone-line rounded-[8px] overflow-hidden">
                <div className="px-6 py-4 bg-paper-deep/65 border-b border-stone-line flex items-center gap-2">
                  <Plane className="w-4 h-4 text-brass shrink-0" />
                  <h2 className="font-serif text-[22px] tracking-[-0.015em] text-navy">
                    Proposed Flight Itinerary
                  </h2>
                </div>
                <div className="p-6 text-[14.5px] text-navy leading-[1.65] whitespace-pre-line font-sans">
                  {flight.proposedItinerary}
                </div>
              </section>
            )}

            {/* SUBMITTED REQUEST DETAILS */}
            <section className="bg-surface border border-stone-line rounded-[8px] overflow-hidden">
              <div className="px-6 py-4 bg-paper-deep/65 border-b border-stone-line">
                <h2 className="font-serif text-[22px] tracking-[-0.015em] text-navy">
                  Requested Travel Details
                </h2>
              </div>
              <dl className="divide-y divide-stone-subtle text-[14.5px]">
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Route</dt>
                  <dd className="sm:col-span-2 font-medium text-navy">
                    {flight.origin} to {flight.destination}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Dates</dt>
                  <dd className="sm:col-span-2 text-navy tabular-nums">
                    Departure: {formatDate(flight.departureDate)}
                    {flight.returnDate
                      ? ` · Return: ${formatDate(flight.returnDate)}`
                      : ""}
                    {flight.isFlexibleDates ? " (Flexible ±2 days)" : ""}
                  </dd>
                </div>
                {multiLegs.length > 0 && (
                  <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Additional Legs</dt>
                    <dd className="sm:col-span-2 space-y-1 text-navy">
                      {multiLegs.map((leg, i) => (
                        <div key={i}>
                          {leg.origin} to {leg.destination}{" "}
                          {leg.date ? `(${leg.date})` : ""}
                        </div>
                      ))}
                    </dd>
                  </div>
                )}
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Passengers &amp; Cabin</dt>
                  <dd className="sm:col-span-2 text-navy tabular-nums">
                    {flight.adults} Adult(s)
                    {flight.children ? `, ${flight.children} Child(ren)` : ""}
                    {flight.infants ? `, ${flight.infants} Infant(s)` : ""} ·{" "}
                    {formatEnumLabel(flight.cabinClass)}
                  </dd>
                </div>
                {flight.preferredAirline && (
                  <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Preferred Airline</dt>
                    <dd className="sm:col-span-2 text-navy">
                      {flight.preferredAirline}
                    </dd>
                  </div>
                )}
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Lead Traveler</dt>
                  <dd className="sm:col-span-2 text-navy tabular-nums">
                    {flight.fullName} · {flight.email}
                    {flight.phone ? ` · ${flight.phone}` : ""}
                  </dd>
                </div>
                {flight.specialRequests && (
                  <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Special Requests</dt>
                    <dd className="sm:col-span-2 text-navy whitespace-pre-line leading-relaxed">
                      {flight.specialRequests}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          {/* RIGHT SIDEBAR: FARE INVOICE LEDGER */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-paper-deep/65 rounded-[10px] overflow-hidden folio-shadow">
              <div className="px-6 py-4 bg-navy text-paper security-watermark-dark border-b border-brass/40 flex items-center gap-2.5">
                <Receipt className="w-4.5 h-4.5 text-brass-light shrink-0" />
                <h2 className="font-serif text-[21px] tracking-[-0.015em] leading-none">
                  Fare Quote &amp; Invoice
                </h2>
              </div>

              <div className="p-6 space-y-5">
                {hasInvoice ? (
                  <div className="space-y-4">
                    <div className="pt-1 border-t-2 border-brass/75 space-y-1.5">
                      {flight.invoiceReference && (
                        <p className="font-mono text-[12px] text-[#5E4514]">
                          Ref {flight.invoiceReference}
                        </p>
                      )}
                      {flight.invoiceAmount && (
                        <p className="font-mono text-[28px] font-semibold tracking-[-0.02em] text-navy tabular-nums leading-tight">
                          {flight.invoiceCurrency} {flight.invoiceAmount}
                        </p>
                      )}
                      <p className="text-[13px] text-ink-muted leading-snug pt-0.5">
                        Covers your confirmed international flight ticket.
                      </p>
                    </div>

                    {flight.paymentInstructions && (
                      <div className="pt-4 border-t border-stone-line/85 space-y-1.5">
                        <p className="text-[12.5px] font-semibold text-navy">
                          Payment instructions
                        </p>
                        <p className="text-[13.5px] text-navy/90 leading-[1.6] whitespace-pre-line">
                          {flight.paymentInstructions}
                        </p>
                      </div>
                    )}

                    <div className="space-y-2.5 pt-1">
                      {flight.invoiceUrl && (
                        <a
                          href={flight.invoiceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[44px] flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-navy text-paper text-[14px] font-medium rounded-[6px] hover:bg-navy-hover active:scale-[0.98] transition-[transform,background-color] duration-150"
                        >
                          <ExternalLink className="w-4 h-4 shrink-0" />
                          <span>Open Fare Invoice</span>
                        </a>
                      )}
                      <a
                        href={buildMailtoUrl(
                          settings.supportEmail,
                          `Flight Payment Confirmation: ${flight.trackingCode}${
                            flight.invoiceReference
                              ? ` (${flight.invoiceReference})`
                              : ""
                          }`,
                          `Hello Santorini Desk,\n\nI am writing regarding payment for flight booking ${flight.trackingCode}.`
                        )}
                        className="min-h-[44px] flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-stone-line bg-surface text-navy text-[13.5px] font-medium rounded-[6px] hover:border-brass hover:bg-brass-soft/50 active:scale-[0.98] transition-[transform,background-color,border-color] duration-150"
                      >
                        <Mail className="w-4 h-4 text-brass shrink-0" />
                        <span>Contact Us About Payment</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-[14px] text-ink-muted leading-[1.6]">
                      Our airline specialists are sourcing optimal fare options
                      for your itinerary. Your quote and official invoice will
                      appear here once ready.
                    </p>
                    <a
                      href={contactEmailUrl}
                      className="min-h-[44px] flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-stone-line bg-surface text-navy text-[13.5px] font-medium rounded-[6px] hover:border-brass hover:bg-brass-soft/50 transition-colors"
                    >
                      <Mail className="w-4 h-4 text-brass shrink-0" />
                      <span>Contact Us</span>
                    </a>
                  </div>
                )}

                {combined.items.length > 1 && combined.finalTotalDisplay && (
                  <div className="pt-4 border-t border-stone-line/85 space-y-1.5">
                    <p className="text-[12px] font-medium text-ink-muted">
                      Combined package total
                    </p>
                    <p className="font-mono text-[20px] font-semibold text-navy tabular-nums">
                      {combined.currency} {combined.finalTotalDisplay}
                    </p>
                    <p className="text-[12.5px] text-ink-muted">
                      Includes your passport &amp; flight items together.
                    </p>
                    <Link
                      href="/portal"
                      className="inline-block pt-1 text-[13.5px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy transition-colors"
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

      <PortalDeskFooter
        agencyName={settings.agencyName}
        officeHours={settings.officeHours}
        supportEmail={settings.supportEmail}
        supportPhone={settings.supportPhone}
        subject={`Flight Request Inquiry: ${flight.trackingCode}`}
      />
    </>
  );
}
