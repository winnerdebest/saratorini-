import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { UserAvatar } from "@/components/UserAvatar";
import { StatusStamp } from "@/components/StatusStamp";
import { UnifiedPackageCard } from "@/components/UnifiedPackageCard";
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
  FilePlus2,
  Plane,
  Camera,
  ArrowUpRight,
  Receipt,
  CheckCircle2,
  Lock,
} from "lucide-react";

export const dynamic = "force-dynamic";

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

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 pb-16 space-y-10">
        {submitted === "package" && (
          <div className="p-4 rounded-[4px] border border-verified/40 bg-verified-soft text-verified flex items-start gap-3 text-[14.5px]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <strong>Passport application &amp; flight request received together.</strong>{" "}
              Our team will review both and post your combined approval and single
              total invoice right here.
            </div>
          </div>
        )}

        {/* BOLD CLIENT IDENTITY & PORTRAIT CARD */}
        <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden shadow-[0_12px_32px_rgba(14,27,51,0.06)]">
          <div className="h-2 bg-navy" />
          <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="relative self-start">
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
                    className="absolute -bottom-2.5 -right-2.5 w-9 h-9 rounded-full bg-navy text-paper border-2 border-surface flex items-center justify-center hover:bg-burgundy transition-colors shadow-sm"
                  >
                    <Camera className="w-4 h-4" />
                  </Link>
                )}
              </div>

              <div className="space-y-2 min-w-0">
                <h1 className="font-serif text-[32px] sm:text-[38px] text-navy leading-tight">
                  {user.fullName}
                </h1>
                <div className="space-y-0.5 text-[14.5px] text-ink-muted">
                  <p>{user.email}</p>
                  {(user.nationality || user.phone) && (
                    <p>
                      {user.nationality || ""}
                      {user.nationality && user.phone ? " · " : ""}
                      {user.phone || ""}
                    </p>
                  )}
                </div>
                <div className="pt-1.5">
                  {hasOpenPackage ? (
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-ink-muted">
                      <Lock className="w-3.5 h-3.5 text-brass shrink-0" />
                      <span>Profile details locked while your package is active</span>
                    </span>
                  ) : (
                    <Link
                      href="/portal/profile"
                      className="inline-flex items-center gap-1.5 text-[14px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy"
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

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch gap-3 shrink-0 lg:min-w-[240px]">
              {activeApplication ? (
                <Link
                  href={`/portal/applications/${activeApplication.id}`}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                >
                  <span>Active Passport ({activeApplication.trackingCode})</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  href="/portal/apply?service=santorini-passport"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                >
                  <FilePlus2 className="w-4 h-4" />
                  <span>New Passport / Visa</span>
                </Link>
              )}

              {activeFlight ? (
                <Link
                  href={`/portal/flights/${activeFlight.id}`}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-surface text-navy text-[14.5px] font-medium border border-brass rounded-[4px] hover:bg-brass-soft transition-colors"
                >
                  <Plane className="w-4 h-4 text-brass" />
                  <span>Active Flight ({activeFlight.trackingCode})</span>
                </Link>
              ) : (
                <Link
                  href="/portal/flights/new"
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-surface text-navy text-[14.5px] font-medium border border-brass rounded-[4px] hover:bg-brass-soft transition-colors"
                >
                  <Plane className="w-4 h-4 text-brass" />
                  <span>Book a Flight</span>
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* UNIFIED PASSPORT + FLIGHT APPROVAL & COMBINED INVOICE */}
        <UnifiedPackageCard
          summary={combinedBilling}
          supportEmail={settings.supportEmail}
          clientName={user.fullName}
        />

        {/* PASSPORT & VISA APPLICATIONS */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4 border-b border-stone-line pb-3.5">
            <div>
              <h2 className="font-serif text-[27px] text-navy">
                My Passport &amp; Visa Applications
              </h2>
              <p className="text-[14px] text-ink-muted">
                Click any application to see review updates, invoices, uploaded
                documents, and approval details.
              </p>
            </div>
            <span className="font-mono text-[12.5px] text-ink-muted tabular-nums">
              {applications.length} total
            </span>
          </div>

          {applications.length === 0 ? (
            <div className="bg-surface border border-stone-line rounded-[6px] p-10 text-center space-y-4">
              <h3 className="font-serif text-[23px] text-navy">
                No passport or visa applications yet
              </h3>
              <p className="text-[14.5px] text-ink-muted max-w-md mx-auto">
                Start your Santorini Passport application or an international
                visa filing. Our desk audits every file before sending your
                invoice.
              </p>
              <Link
                href="/portal/apply?service=santorini-passport"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Start Santorini Passport Application</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => {
                const meta = APPLICATION_STATUS_META[app.status];
                const hasInvoice = Boolean(
                  app.invoiceAmount || app.invoiceReference || app.paymentInstructions
                );
                const isApproved =
                  app.status === "APPROVED" ||
                  app.status === "READY_FOR_DELIVERY" ||
                  app.status === "COMPLETED";

                return (
                  <Link
                    key={app.id}
                    href={`/portal/applications/${app.id}`}
                    className="block bg-surface border border-stone-line rounded-[6px] hover:border-navy transition-colors overflow-hidden"
                  >
                    <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
                      <div className="flex items-start gap-4 min-w-0">
                        {app.service.showPassportVisual && app.service.passportVisualPath && (
                          <img
                            src={app.service.passportVisualPath}
                            alt="Santorini Passport"
                            className="hidden sm:block w-20 h-22 object-cover rounded-[4px] border border-stone-line shrink-0"
                          />
                        )}
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono text-[12.5px] font-semibold text-burgundy tracking-wide">
                              {app.trackingCode}
                            </span>
                            <StatusStamp label={meta.stamp} tone={meta.tone} />
                          </div>
                          <h3 className="font-serif text-[22px] text-navy leading-snug">
                            {app.service.name}
                          </h3>
                          <p className="text-[13.5px] text-ink-muted">
                            Submitted {formatDate(app.createdAt)} ·{" "}
                            {app._count.documents} document
                            {app._count.documents === 1 ? "" : "s"} ·{" "}
                            {app.urgencyTier} priority
                          </p>
                          {app.publicStatusNote && (
                            <p className="text-[13.5px] text-navy/90 pt-1 line-clamp-2">
                              <strong>Officer note:</strong> {app.publicStatusNote}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2 shrink-0 border-t md:border-t-0 border-stone-subtle pt-3 md:pt-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {hasInvoice && (
                            <span className="inline-flex items-center gap-1 text-[12px] font-medium px-2.5 py-1 rounded-[3px] bg-brass-soft text-[#6D5118] border border-brass/50">
                              <Receipt className="w-3.5 h-3.5" />
                              Invoice Ready
                            </span>
                          )}
                          {isApproved && (
                            <span className="inline-flex items-center gap-1 text-[12px] font-medium px-2.5 py-1 rounded-[3px] bg-verified-soft text-verified border border-verified/40">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Approved
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[14px] font-medium text-navy">
                          <span>View Details</span>
                          <ArrowUpRight className="w-4 h-4 text-brass" />
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* AIRLINE / FLIGHT BOOKING REQUESTS */}
        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4 border-b border-stone-line pb-3.5">
            <div>
              <h2 className="font-serif text-[27px] text-navy">
                Airline Booking Requests
              </h2>
              <p className="text-[14px] text-ink-muted">
                Track proposed flight itineraries, fare invoices, and issued
                e-tickets.
              </p>
            </div>
            <span className="font-mono text-[12.5px] text-ink-muted tabular-nums">
              {flights.length} total
            </span>
          </div>

          {flights.length === 0 ? (
            <div className="bg-surface border border-stone-line rounded-[6px] p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="font-serif text-[21px] text-navy">
                  No airline bookings requested yet
                </h3>
                <p className="text-[14px] text-ink-muted">
                  Need flights alongside your passport or visa? Submit your
                  itinerary details for tailored international fares.
                </p>
              </div>
              <Link
                href="/portal/flights/new"
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-brass text-navy text-[14px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors shrink-0"
              >
                <Plane className="w-4 h-4 text-brass" />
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
                    className="block bg-surface border border-stone-line rounded-[6px] hover:border-navy transition-colors p-5 sm:p-6"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-mono text-[12.5px] font-semibold text-burgundy tracking-wide">
                            {fl.trackingCode}
                          </span>
                          <StatusStamp label={meta.stamp} tone={meta.tone} />
                        </div>
                        <h3 className="font-serif text-[22px] text-navy">
                          {fl.origin} &rarr; {fl.destination}
                        </h3>
                        <p className="text-[13.5px] text-ink-muted tabular-nums">
                          Departs {formatDate(fl.departureDate)}
                          {fl.returnDate ? ` · Returns ${formatDate(fl.returnDate)}` : ""} ·{" "}
                          {totalPax} passenger{totalPax === 1 ? "" : "s"} ·{" "}
                          {fl.cabinClass.replace("_", " ")}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {fl.invoiceAmount && (
                          <span className="font-mono text-[14px] font-semibold text-navy bg-brass-soft border border-brass/50 px-3 py-1 rounded-[3px]">
                            {fl.invoiceCurrency} {fl.invoiceAmount}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-[14px] font-medium text-navy">
                          <span>View Quote</span>
                          <ArrowUpRight className="w-4 h-4 text-brass" />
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
    </>
  );
}
