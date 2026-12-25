import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminNav } from "@/components/AdminNav";
import { UserAvatar } from "@/components/UserAvatar";
import { StatusStamp } from "@/components/StatusStamp";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  APPLICATION_STATUS_META,
  FLIGHT_STATUS_META,
  formatDate,
} from "@/lib/format";
import { ArrowUpRight, Search, Plane, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tab?: string }>;
}) {
  const admin = await requireAdmin();
  const { q = "", tab = "all" } = await searchParams;
  const query = q.trim();

  const [applications, flights, clientCount] = await Promise.all([
    prisma.application.findMany({
      where: query
        ? {
            OR: [
              { trackingCode: { contains: query, mode: "insensitive" } },
              { fullName: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
            ],
          }
        : undefined,
      include: {
        service: true,
        user: {
          select: {
            id: true,
            fullName: true,
            avatarStorageKey: true,
            updatedAt: true,
          },
        },
        _count: { select: { documents: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.flightBooking.findMany({
      where: query
        ? {
            OR: [
              { trackingCode: { contains: query, mode: "insensitive" } },
              { fullName: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
              { origin: { contains: query, mode: "insensitive" } },
              { destination: { contains: query, mode: "insensitive" } },
            ],
          }
        : undefined,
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
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.count({ where: { role: "CLIENT" } }),
  ]);

  const awaitingReviewCount = applications.filter(
    (a) => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW"
  ).length;
  const invoiceSentCount = applications.filter(
    (a) => a.status === "INVOICE_SENT"
  ).length;
  const approvedCount = applications.filter(
    (a) =>
      a.status === "APPROVED" ||
      a.status === "READY_FOR_DELIVERY" ||
      a.status === "COMPLETED"
  ).length;
  const pendingFlightsCount = flights.filter(
    (f) => f.status === "SUBMITTED" || f.status === "SEARCHING_FARES"
  ).length;

  const showApps = tab === "all" || tab === "applications";
  const showFlights = tab === "all" || tab === "flights";

  return (
    <>
      <SiteHeader user={admin} />
      <AdminNav active="queue" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 space-y-9">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-serif text-[34px] text-navy leading-tight">
              Consular Review &amp; Approval Queue
            </h1>
            <p className="text-[14.5px] text-ink-muted">
              Audit uploaded documents, issue official invoices, quote airline
              itineraries, and approve client dossiers.
            </p>
          </div>

          <form method="GET" action="/admin" className="flex items-center gap-2">
            <input type="hidden" name="tab" value={tab} />
            <div className="relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search ref, client, city..."
                className="pl-9 pr-3.5 py-2 w-60 sm:w-72 bg-surface border border-stone-line rounded-[4px] text-[14px] text-navy"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-navy text-paper text-[14px] font-medium rounded-[4px] hover:bg-navy-hover cursor-pointer"
            >
              Search
            </button>
          </form>
        </div>

        {/* STRUCTURED LEDGER SUMMARY BAR */}
        <section className="bg-surface border border-stone-line rounded-[6px] grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-stone-line">
          <div className="p-5 space-y-1">
            <p className="text-[12.5px] text-ink-muted">Awaiting Review</p>
            <p className="font-serif text-[30px] text-navy tabular-nums">
              {awaitingReviewCount}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-[12.5px] text-ink-muted">Invoices Out</p>
            <p className="font-serif text-[30px] text-brass tabular-nums">
              {invoiceSentCount}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-[12.5px] text-ink-muted">Approved Files</p>
            <p className="font-serif text-[30px] text-verified tabular-nums">
              {approvedCount}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-[12.5px] text-ink-muted">Pending Flight Quotes</p>
            <p className="font-serif text-[30px] text-burgundy tabular-nums">
              {pendingFlightsCount}
            </p>
          </div>
          <div className="p-5 space-y-1 col-span-2 sm:col-span-1">
            <p className="text-[12.5px] text-ink-muted">Registered Clients</p>
            <p className="font-serif text-[30px] text-navy tabular-nums">
              {clientCount}
            </p>
          </div>
        </section>

        {/* FILTER TABS */}
        <div className="flex flex-wrap items-center gap-2 border-b border-stone-line pb-4">
          {[
            ["all", `All Submissions (${applications.length + flights.length})`],
            ["applications", `Passports & Visas (${applications.length})`],
            ["flights", `Airline Bookings (${flights.length})`],
          ].map(([key, label]) => (
            <Link
              key={key}
              href={`/admin?tab=${key}${query ? `&q=${encodeURIComponent(query)}` : ""}`}
              className={`px-4 py-2 text-[13.5px] font-medium rounded-[4px] border transition-colors ${
                tab === key
                  ? "bg-navy text-paper border-navy"
                  : "bg-surface text-navy border-stone-line hover:border-brass"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* PASSPORT & VISA APPLICATIONS TABLE */}
        {showApps && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-navy">
              <FileText className="w-4 h-4 text-brass" />
              <h2 className="font-serif text-[25px]">
                Passport &amp; Visa Applications
              </h2>
            </div>

            <div className="bg-surface border border-stone-line rounded-[6px] overflow-x-auto">
              {applications.length === 0 ? (
                <p className="p-8 text-center text-[14.5px] text-ink-muted">
                  No passport or visa applications match this filter.
                </p>
              ) : (
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="bg-paper-deep border-b border-stone-line text-[12px] font-mono uppercase tracking-wider text-ink-muted">
                      <th className="py-3.5 px-5">Reference</th>
                      <th className="py-3.5 px-4">Applicant</th>
                      <th className="py-3.5 px-4">Service</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Submitted</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-subtle text-[14px]">
                    {applications.map((app) => {
                      const meta = APPLICATION_STATUS_META[app.status];
                      return (
                        <tr key={app.id} className="hover:bg-paper/60 transition-colors">
                          <td className="py-4 px-5 font-mono text-[13px] font-semibold text-burgundy whitespace-nowrap">
                            {app.trackingCode}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <UserAvatar
                                userId={app.user.id}
                                fullName={app.fullName}
                                hasAvatar={Boolean(app.user.avatarStorageKey)}
                                cacheKey={app.user.updatedAt}
                                size="sm"
                              />
                              <div>
                                <div className="font-medium text-navy">
                                  {app.fullName}
                                </div>
                                <div className="text-[12.5px] text-ink-muted">
                                  {app.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="font-medium text-navy">
                              {app.service.name}
                            </div>
                            <div className="text-[12px] text-ink-muted">
                              {app._count.documents} doc(s) · {app.urgencyTier}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <StatusStamp label={meta.stamp} tone={meta.tone} />
                          </td>
                          <td className="py-4 px-4 text-ink-muted whitespace-nowrap tabular-nums">
                            {formatDate(app.createdAt)}
                          </td>
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <Link
                                href={`/admin/clients/${app.user.id}`}
                                className="inline-flex items-center px-3 py-1.5 border border-brass bg-brass-soft text-[#6D5118] text-[12.5px] font-medium rounded-[4px] hover:bg-brass hover:text-paper transition-colors"
                              >
                                Package
                              </Link>
                              <Link
                                href={`/admin/applications/${app.id}`}
                                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-navy text-paper text-[13px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                              >
                                <span>Review</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}

        {/* AIRLINE BOOKING REQUESTS TABLE */}
        {showFlights && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-navy">
              <Plane className="w-4 h-4 text-brass" />
              <h2 className="font-serif text-[25px]">
                Airline Booking Requests
              </h2>
            </div>

            <div className="bg-surface border border-stone-line rounded-[6px] overflow-x-auto">
              {flights.length === 0 ? (
                <p className="p-8 text-center text-[14.5px] text-ink-muted">
                  No airline booking requests match this filter.
                </p>
              ) : (
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="bg-paper-deep border-b border-stone-line text-[12px] font-mono uppercase tracking-wider text-ink-muted">
                      <th className="py-3.5 px-5">Reference</th>
                      <th className="py-3.5 px-4">Traveler</th>
                      <th className="py-3.5 px-4">Itinerary</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Departure</th>
                      <th className="py-3.5 px-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-subtle text-[14px]">
                    {flights.map((fl) => {
                      const meta = FLIGHT_STATUS_META[fl.status];
                      return (
                        <tr key={fl.id} className="hover:bg-paper/60 transition-colors">
                          <td className="py-4 px-5 font-mono text-[13px] font-semibold text-burgundy whitespace-nowrap">
                            {fl.trackingCode}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <UserAvatar
                                userId={fl.user.id}
                                fullName={fl.fullName}
                                hasAvatar={Boolean(fl.user.avatarStorageKey)}
                                cacheKey={fl.user.updatedAt}
                                size="sm"
                              />
                              <div>
                                <div className="font-medium text-navy">
                                  {fl.fullName}
                                </div>
                                <div className="text-[12.5px] text-ink-muted">
                                  {fl.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="font-medium text-navy">
                              {fl.origin} &rarr; {fl.destination}
                            </div>
                            <div className="text-[12px] text-ink-muted">
                              {fl.adults + fl.children + fl.infants} pax ·{" "}
                              {fl.cabinClass.replace("_", " ")}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <StatusStamp label={meta.stamp} tone={meta.tone} />
                          </td>
                          <td className="py-4 px-4 text-ink-muted whitespace-nowrap tabular-nums">
                            {formatDate(fl.departureDate)}
                          </td>
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <Link
                                href={`/admin/clients/${fl.user.id}`}
                                className="inline-flex items-center px-3 py-1.5 border border-brass bg-brass-soft text-[#6D5118] text-[12.5px] font-medium rounded-[4px] hover:bg-brass hover:text-paper transition-colors"
                              >
                                Package
                              </Link>
                              <Link
                                href={`/admin/flights/${fl.id}`}
                                className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-navy text-paper text-[13px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                              >
                                <span>Quote / Review</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
