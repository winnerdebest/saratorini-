import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { UserAvatar } from "@/components/UserAvatar";
import { StatusStamp } from "@/components/StatusStamp";
import { UnifiedPackageCard } from "@/components/UnifiedPackageCard";
import {
  APPLICATION_MILESTONES,
  DossierProgressRail,
  FLIGHT_MILESTONES,
} from "@/components/DossierProgressRail";
import { PortalDeskFooter } from "@/components/PortalDeskFooter";
import { requireUser } from "@/lib/auth";
import { getAgencySettings } from "@/lib/settings";
import { computeCombinedBilling } from "@/lib/billing";
import { CLEARED_APP_STATUSES, CLEARED_FLIGHT_STATUSES } from "@/lib/limits";
import { prisma } from "@/lib/prisma";
import {
  APPLICATION_STATUS_META,
  FLIGHT_STATUS_META,
  formatDate,
} from "@/lib/format";
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  FilePlus2,
  Globe,
  Lock,
  Mail,
  Phone,
  Plane,
  Receipt,
  ShieldCheck,
} from "lucide-react";

export const dynamic = "force-dynamic";

function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default async function ClientPortalPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string }>;
}) {
  const { submitted } = await searchParams;
  const user = await requireUser("/portal");

  const [applications, flights, billingPackage, settings] = await Promise.all([
    prisma.application.findMany({
      where: { userId: user.id },
      include: {
        service: true,
        _count: { select: { documents: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.flightBooking.findMany({
      where: { userId: user.id },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.billingPackage.findUnique({
      where: { userId: user.id },
    }),
    getAgencySettings(),
  ]);

  const activeApplication = applications.find(
    (a) => !CLEARED_APP_STATUSES.includes(a.status)
  );
  const activeFlight = flights.find(
    (f) => !CLEARED_FLIGHT_STATUSES.includes(f.status)
  );
  const hasOpenPackage = Boolean(activeApplication || activeFlight);

  const combinedBilling = computeCombinedBilling({
    applications: applications.map((a) => ({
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
    flights: flights.map((f) => ({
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
    billingPackage,
  });

  const hasFocalPackage = combinedBilling.hasAnyBillingOrApproval;

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 sm:py-12 pb-14 sm:pb-16 space-y-7 sm:space-y-11">
        {submitted === "package" && (
          <div className="p-4 sm:p-5 rounded-[8px] ring-1 ring-inset ring-verified/30 bg-verified-soft text-[#154C3C] flex items-start gap-3 text-[14.5px] animate-notice-in">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-verified" />
            <div className="leading-relaxed">
              <strong className="font-semibold">
                Passport application &amp; flight request received together.
              </strong>{" "}
              Our team will review both and post your combined approval and
              single total invoice right here.
            </div>
          </div>
        )}

        {/* OFFICIAL CLIENT CREDENTIAL FOLIO */}
        <section
          aria-label="Client Credential Overview"
          className="bg-surface rounded-[10px] overflow-hidden folio-shadow"
        >
          {/* Consular Top Band */}
          <div className="px-4 sm:px-8 py-3 sm:py-3.5 bg-navy text-paper security-watermark-dark border-b border-brass/40 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-[12.5px] font-medium tracking-[0.03em] text-paper/90">
              <ShieldCheck className="w-4 h-4 text-brass-light shrink-0" />
              <span>Private Client Dossier</span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-paper/10 ring-1 ring-inset ring-paper/15 text-[12px] font-medium text-paper/90">
              {hasOpenPackage ? (
                <>
                  <Lock className="w-3.5 h-3.5 text-brass-light shrink-0" />
                  <span>Active Package</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-brass-light shrink-0" />
                  <span>Account Active</span>
                </>
              )}
            </div>
          </div>

          {/* Holder Identity & Actions */}
          <div className="p-4 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-7">
            <div className="grid grid-cols-[auto_1fr] sm:flex sm:flex-row sm:items-center gap-x-4 gap-y-3.5 sm:gap-6 min-w-0">
              <div className="relative self-center sm:self-start shrink-0">
                <UserAvatar
                  userId={user.id}
                  fullName={user.fullName}
                  hasAvatar={Boolean(user.avatarStorageKey)}
                  cacheKey={user.updatedAt}
                  size="portrait-lg"
                  variant="portrait"
                />
                {!user.avatarStorageKey && !hasOpenPackage && (
                  <Link
                    href="/portal/profile"
                    aria-label="Upload portrait photo"
                    className="absolute -bottom-2 -right-2 sm:-bottom-2.5 sm:-right-2.5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-navy text-paper ring-2 ring-surface flex items-center justify-center hover:bg-burgundy transition-colors shadow-sm"
                  >
                    <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </Link>
                )}
              </div>

              <div className="self-center sm:hidden space-y-1.5 min-w-0">
                <h1 className="font-serif text-[27px] text-navy leading-[1.1] tracking-[-0.02em]">
                  {user.fullName}
                </h1>
                <div>
                  {hasOpenPackage ? (
                    <span className="inline-flex items-start gap-1.5 text-[12px] text-ink-muted leading-snug">
                      <Lock className="w-3.5 h-3.5 text-brass shrink-0 mt-0.5" />
                      <span>Profile locked while active</span>
                    </span>
                  ) : (
                    <Link
                      href="/portal/profile"
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy transition-colors"
                    >
                      <span>
                        {user.avatarStorageKey
                          ? "Edit profile details"
                          : "Upload portrait photo"}
                      </span>
                    </Link>
                  )}
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 space-y-3 min-w-0">
                <h1 className="hidden sm:block font-serif text-[38px] text-navy leading-[1.08] tracking-[-0.02em]">
                  {user.fullName}
                </h1>

                <ul className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-1.5 text-[13.5px] sm:text-[14px] text-ink-muted">
                  <li className="inline-flex items-center gap-1.5 min-w-0">
                    <Mail className="w-3.5 h-3.5 text-brass shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </li>
                  {user.nationality && (
                    <li className="inline-flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-brass shrink-0" />
                      <span>{user.nationality}</span>
                    </li>
                  )}
                  {user.phone && (
                    <li className="inline-flex items-center gap-1.5 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-brass shrink-0" />
                      <span>{user.phone}</span>
                    </li>
                  )}
                </ul>

                <div className="hidden sm:block pt-0.5">
                  {hasOpenPackage ? (
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-muted">
                      <Lock className="w-3.5 h-3.5 text-brass shrink-0" />
                      <span>
                        Profile details locked while your package is active
                      </span>
                    </span>
                  ) : (
                    <Link
                      href="/portal/profile"
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy transition-colors"
                    >
                      <span>
                        {user.avatarStorageKey
                          ? "Edit profile details"
                          : "Upload your portrait photo (one-time)"}
                      </span>
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Purposeful Action Cluster — compact 2-col row on mobile, stacked on desktop */}
            <div className="grid grid-cols-2 sm:flex sm:flex-row lg:flex-col items-stretch gap-2 sm:gap-2.5 shrink-0 lg:min-w-[238px]">
              {activeApplication ? (
                <Link
                  href={`/portal/applications/${activeApplication.id}`}
                  className={`min-h-[46px] inline-flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 text-[13.5px] sm:text-[14px] font-medium rounded-[6px] active:scale-[0.98] transition-[transform,background-color,border-color] duration-150 ${
                    hasFocalPackage
                      ? "bg-paper text-navy border border-stone-line hover:border-navy/45 hover:bg-paper-deep/75"
                      : "bg-navy text-paper hover:bg-navy-hover"
                  }`}
                >
                  <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1 min-w-0 leading-tight sm:leading-normal">
                    <span className="truncate">Active Passport</span>
                    <span
                      className={`font-mono text-[11px] sm:text-[12px] truncate ${
                        hasFocalPackage ? "text-ink-muted" : "text-brass-light"
                      }`}
                    >
                      <span className="hidden sm:inline">(</span>
                      {activeApplication.trackingCode}
                      <span className="hidden sm:inline">)</span>
                    </span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 text-brass" />
                </Link>
              ) : (
                <Link
                  href="/portal/apply?service=santorini-passport"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-3.5 sm:px-5 py-2.5 bg-navy text-paper text-[13.5px] sm:text-[14px] font-medium rounded-[6px] hover:bg-navy-hover active:scale-[0.98] transition-[transform,background-color] duration-150"
                >
                  <FilePlus2 className="w-4 h-4 shrink-0" />
                  <span className="truncate">New Passport</span>
                </Link>
              )}

              {activeFlight ? (
                <Link
                  href={`/portal/flights/${activeFlight.id}`}
                  className="min-h-[46px] inline-flex items-center justify-between gap-2 sm:gap-3 px-3 sm:px-4 py-2.5 bg-paper text-navy text-[13.5px] sm:text-[14px] font-medium border border-stone-line rounded-[6px] hover:border-brass hover:bg-brass-soft/45 active:scale-[0.98] transition-[transform,background-color,border-color] duration-150"
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <Plane className="hidden sm:block w-4 h-4 text-brass shrink-0" />
                    <span className="flex flex-col sm:flex-row sm:items-baseline sm:gap-1 min-w-0 leading-tight sm:leading-normal">
                      <span className="truncate">Active Flight</span>
                      <span className="font-mono text-[11px] sm:text-[12px] text-ink-muted truncate">
                        <span className="hidden sm:inline">(</span>
                        {activeFlight.trackingCode}
                        <span className="hidden sm:inline">)</span>
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0 text-brass" />
                </Link>
              ) : (
                <Link
                  href="/portal/flights/new"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-3.5 sm:px-5 py-2.5 bg-surface text-navy text-[13.5px] sm:text-[14px] font-medium border border-brass/75 rounded-[6px] hover:bg-brass-soft/60 active:scale-[0.98] transition-[transform,background-color] duration-150"
                >
                  <Plane className="w-4 h-4 text-brass shrink-0" />
                  <span className="truncate">Book a Flight</span>
                </Link>
              )}
            </div>
          </div>

          {/* Quiet Dossier Standing Strip */}
          <dl className="px-4 sm:px-8 py-3.5 sm:py-4 bg-paper-deep/55 border-t border-stone-subtle grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 sm:gap-6 text-[13px] sm:text-[13.5px]">
            <div className="space-y-0.5 min-w-0">
              <dt className="text-[11.5px] sm:text-[12px] font-medium text-ink-muted">
                Passport &amp; Visa File
              </dt>
              <dd className="font-medium text-navy truncate">
                {activeApplication ? (
                  <>
                    <span className="font-mono text-[12px] sm:text-[12.5px] text-burgundy">
                      {activeApplication.trackingCode}
                    </span>
                    <span className="hidden sm:inline text-ink-muted font-normal">
                      {" — "}
                      {APPLICATION_STATUS_META[activeApplication.status].label}
                    </span>
                  </>
                ) : applications.length > 0 ? (
                  <span className="tabular-nums">
                    {applications.length} completed{" "}
                    {applications.length === 1 ? "file" : "files"}
                  </span>
                ) : (
                  <span className="text-ink-muted font-normal">
                    No active filing
                  </span>
                )}
              </dd>
            </div>

            <div className="space-y-0.5 min-w-0 col-span-2 sm:col-span-1 order-3 sm:order-2">
              <dt className="text-[11.5px] sm:text-[12px] font-medium text-ink-muted">
                Airline Itinerary
              </dt>
              <dd className="font-medium text-navy sm:truncate">
                {activeFlight ? (
                  <span>
                    {activeFlight.origin} to {activeFlight.destination}
                  </span>
                ) : flights.length > 0 ? (
                  <span className="tabular-nums">
                    {flights.length} past{" "}
                    {flights.length === 1 ? "booking" : "bookings"}
                  </span>
                ) : (
                  <span className="text-ink-muted font-normal">
                    No flight requested
                  </span>
                )}
              </dd>
            </div>

            <div className="space-y-0.5 min-w-0 order-2 sm:order-3">
              <dt className="text-[11.5px] sm:text-[12px] font-medium text-ink-muted">
                Settlement Standing
              </dt>
              <dd className="font-medium tabular-nums truncate">
                {combinedBilling.isPaid && combinedBilling.finalTotalDisplay ? (
                  <span className="text-[#154C3C]">
                    Paid ({combinedBilling.currency}{" "}
                    {combinedBilling.finalTotalDisplay})
                  </span>
                ) : combinedBilling.finalTotalDisplay ? (
                  <span className="text-navy font-mono text-[13px] sm:text-[13.5px] font-semibold">
                    {combinedBilling.currency}{" "}
                    {combinedBilling.finalTotalDisplay}{" "}
                    <span className="font-sans font-normal text-ink-muted">
                      due
                    </span>
                  </span>
                ) : (
                  <span className="text-ink-muted font-normal">
                    No balance due
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </section>

        {/* FOCAL POINT: UNIFIED PASSPORT + FLIGHT APPROVAL & COMBINED INVOICE */}
        <UnifiedPackageCard
          summary={combinedBilling}
          supportEmail={settings.supportEmail}
          clientName={user.fullName}
        />

        {/* PASSPORT & VISA DOSSIERS */}
        <section className="space-y-5 pt-1">
          <div className="space-y-1 border-b border-stone-line pb-3.5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-serif text-[26px] sm:text-[28px] tracking-[-0.015em] text-navy leading-tight">
                My Passport &amp; Visa Applications
              </h2>
              <span className="font-mono text-[12px] text-ink-muted tabular-nums shrink-0">
                {applications.length}{" "}
                {applications.length === 1 ? "file" : "files"}
              </span>
            </div>
            <p className="text-[14px] text-ink-muted max-w-[65ch]">
              Select any dossier to inspect officer updates, invoices, uploaded
              documents, and clearance details.
            </p>
          </div>

          {applications.length === 0 ? (
            <div className="bg-surface border border-stone-line rounded-[8px] p-10 text-center space-y-4">
              <h3 className="font-serif text-[23px] tracking-[-0.015em] text-navy">
                No passport or visa applications yet
              </h3>
              <p className="text-[14.5px] text-ink-muted max-w-md mx-auto leading-relaxed">
                Start your Santorini Passport application or an international
                visa filing. Our desk audits every file before sending your
                invoice.
              </p>
              <Link
                href="/portal/apply?service=santorini-passport"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-navy text-paper text-[14.5px] font-medium rounded-[6px] hover:bg-navy-hover transition-colors"
              >
                <FilePlus2 className="w-4 h-4 shrink-0" />
                <span>Start Santorini Passport Application</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => {
                const meta = APPLICATION_STATUS_META[app.status];
                const hasInvoice = Boolean(
                  app.invoiceAmount ||
                    app.invoiceReference ||
                    app.paymentInstructions
                );
                const showInvoiceBadge =
                  hasInvoice &&
                  app.status !== "INVOICE_SENT" &&
                  app.status !== "PAYMENT_CONFIRMED" &&
                  app.status !== "COMPLETED";

                return (
                  <Link
                    key={app.id}
                    href={`/portal/applications/${app.id}`}
                    className="dossier-card group block bg-surface border border-stone-line rounded-[8px] overflow-hidden"
                  >
                    <div className="p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6">
                      <div className="flex items-start gap-4 sm:gap-5 min-w-0 flex-1">
                        {app.service.showPassportVisual &&
                          app.service.passportVisualPath && (
                            <img
                              src={app.service.passportVisualPath}
                              alt="Santorini Passport"
                              className="hidden sm:block w-20 h-24 object-cover rounded-[6px] ring-1 ring-inset ring-black/10 shrink-0"
                            />
                          )}
                        <div className="space-y-3 min-w-0 flex-1">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span className="font-mono text-[12.5px] font-semibold text-burgundy tracking-[0.04em]">
                                {app.trackingCode}
                              </span>
                              <StatusStamp
                                label={meta.stamp}
                                tone={meta.tone}
                              />
                              {showInvoiceBadge && !app.invoiceAmount && (
                                <span className="inline-flex items-center gap-1 text-[11.5px] font-medium px-2 py-0.5 rounded-[4px] bg-brass-soft text-[#5E4514] ring-1 ring-inset ring-brass/35">
                                  <Receipt className="w-3 h-3" />
                                  <span>Invoice Ready</span>
                                </span>
                              )}
                            </div>

                            <h3 className="font-serif text-[22px] tracking-[-0.015em] text-navy leading-snug">
                              {app.service.name}
                            </h3>

                            <p className="text-[13.5px] text-ink-muted tabular-nums">
                              Submitted {formatDate(app.createdAt)} ·{" "}
                              {app._count.documents}{" "}
                              {app._count.documents === 1
                                ? "document"
                                : "documents"}{" "}
                              · {formatEnumLabel(app.urgencyTier)} priority
                            </p>
                          </div>

                          {app.status !== "CANCELLED" && (
                            <DossierProgressRail
                              milestones={APPLICATION_MILESTONES}
                              currentStep={meta.step}
                              variant="compact"
                            />
                          )}

                          {app.publicStatusNote && (
                            <div className="bg-paper px-3.5 py-2.5 rounded-[6px] max-w-[65ch]">
                              <p className="text-[13.5px] text-navy/90 leading-relaxed line-clamp-2">
                                <strong className="font-semibold text-navy">
                                  Officer note:
                                </strong>{" "}
                                {app.publicStatusNote}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 border-stone-subtle pt-4 lg:pt-0 lg:min-w-[148px]">
                        {app.invoiceAmount ? (
                          <div className="lg:text-right">
                            <p className="text-[11.5px] text-ink-muted">
                              Invoice amount
                            </p>
                            <p className="font-mono text-[16px] font-semibold text-navy tabular-nums">
                              {app.invoiceCurrency} {app.invoiceAmount}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[12.5px] text-ink-muted">
                            {meta.label}
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 text-[14px] font-medium text-navy group-hover:text-burgundy transition-colors">
                          <span>View details</span>
                          <ArrowUpRight className="w-4 h-4 text-brass shrink-0" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* AIRLINE ITINERARY REQUESTS (BOARDING-SLIP TREATMENT) */}
        <section className="space-y-5 pt-1">
          <div className="space-y-1 border-b border-stone-line pb-3.5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="font-serif text-[26px] sm:text-[28px] tracking-[-0.015em] text-navy leading-tight">
                Airline Booking Requests
              </h2>
              <span className="font-mono text-[12px] text-ink-muted tabular-nums shrink-0">
                {flights.length} {flights.length === 1 ? "booking" : "bookings"}
              </span>
            </div>
            <p className="text-[14px] text-ink-muted max-w-[65ch]">
              Track proposed flight itineraries, fare invoices, and issued
              e-tickets.
            </p>
          </div>

          {flights.length === 0 ? (
            <div className="bg-surface border border-stone-line rounded-[8px] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1">
                <h3 className="font-serif text-[21px] tracking-[-0.015em] text-navy">
                  No airline bookings requested yet
                </h3>
                <p className="text-[14px] text-ink-muted max-w-[56ch] leading-relaxed">
                  Need flights alongside your passport or visa? Submit your
                  itinerary details for tailored international fares.
                </p>
              </div>
              <Link
                href="/portal/flights/new"
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-brass/80 text-navy text-[14px] font-medium rounded-[6px] hover:bg-brass-soft/60 transition-colors shrink-0"
              >
                <Plane className="w-4 h-4 text-brass shrink-0" />
                <span>Request a Flight</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {flights.map((fl) => {
                const meta = FLIGHT_STATUS_META[fl.status];
                const totalPax = fl.adults + fl.children + fl.infants;

                return (
                  <Link
                    key={fl.id}
                    href={`/portal/flights/${fl.id}`}
                    className="dossier-card group block bg-surface border border-stone-line rounded-[8px] overflow-hidden"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12">
                      {/* Main Flight Route Area */}
                      <div className="md:col-span-8 lg:col-span-9 p-4 sm:p-6 space-y-3.5 sm:space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-[12.5px] font-semibold text-burgundy tracking-[0.04em]">
                              {fl.trackingCode}
                            </span>
                            <StatusStamp label={meta.stamp} tone={meta.tone} />
                          </div>
                          <span className="text-[12.5px] text-ink-muted font-medium">
                            {formatEnumLabel(fl.tripType)} ·{" "}
                            {formatEnumLabel(fl.cabinClass)}
                          </span>
                        </div>

                        {/* Route Strip — stacked boarding-pass rhythm on mobile, horizontal bar on sm+ */}
                        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1 sm:gap-x-3.5 sm:gap-y-1.5">
                          <h3 className="font-serif text-[21px] sm:text-[25px] tracking-[-0.015em] text-navy leading-snug">
                            {fl.origin}
                          </h3>
                          <span
                            aria-hidden="true"
                            className="inline-flex items-center gap-2 text-brass shrink-0 py-0.5 sm:py-0"
                          >
                            <span className="hidden sm:block w-8 h-px bg-stone-line" />
                            <Plane className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                            <span className="sm:hidden text-[11.5px] font-mono uppercase tracking-[0.06em] text-ink-muted">
                              to
                            </span>
                            <span className="hidden sm:block w-8 h-px bg-stone-line" />
                          </span>
                          <span className="font-serif text-[21px] sm:text-[25px] tracking-[-0.015em] text-navy leading-snug">
                            {fl.destination}
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
                          <p className="text-[13.5px] text-ink-muted tabular-nums">
                            Departs{" "}
                            <strong className="font-medium text-navy">
                              {formatDate(fl.departureDate)}
                            </strong>
                            {fl.returnDate ? (
                              <>
                                {" · "}Returns{" "}
                                <strong className="font-medium text-navy">
                                  {formatDate(fl.returnDate)}
                                </strong>
                              </>
                            ) : null}
                            {" · "}
                            {totalPax}{" "}
                            {totalPax === 1 ? "passenger" : "passengers"}
                          </p>

                          {fl.status !== "CANCELLED" && (
                            <div className="w-full sm:w-56 shrink-0">
                              <DossierProgressRail
                                milestones={FLIGHT_MILESTONES}
                                currentStep={meta.step}
                                variant="compact"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Boarding-Pass Fare Stub */}
                      <div className="md:col-span-4 lg:col-span-3 p-4 sm:p-6 bg-paper-deep/50 border-t md:border-t-0 md:border-l border-dashed border-stone-line flex flex-row md:flex-col items-center md:items-end justify-between gap-3">
                        <div className="md:text-right space-y-0.5">
                          <p className="text-[11.5px] font-medium text-ink-muted">
                            {fl.invoiceAmount ? "Fare quote" : "Payment status"}
                          </p>
                          {fl.invoiceAmount ? (
                            <p className="font-mono text-[19px] font-semibold text-navy tabular-nums">
                              {fl.invoiceCurrency} {fl.invoiceAmount}
                            </p>
                          ) : (
                            <p className="text-[13.5px] font-medium text-navy/80">
                              {["PAYMENT_CONFIRMED", "TICKETED", "COMPLETED"].includes(
                                fl.status
                              )
                                ? "Paid"
                                : meta.label}
                            </p>
                          )}
                        </div>

                        <span className="inline-flex items-center gap-1 text-[14px] font-medium text-navy group-hover:text-burgundy transition-colors">
                          <span>View quote</span>
                          <ArrowUpRight className="w-4 h-4 text-brass shrink-0" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <PortalDeskFooter
        agencyName={settings.agencyName}
        officeHours={settings.officeHours}
        supportEmail={settings.supportEmail}
        supportPhone={settings.supportPhone}
      />
    </>
  );
}
