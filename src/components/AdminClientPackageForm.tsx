"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ApplicationStatus, FlightStatus } from "@prisma/client";
import {
  APPLICATION_STATUS_META,
  FLIGHT_STATUS_META,
  formatMoneyAmount,
  parseMoneyAmount,
} from "@/lib/format";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Plane,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { Spinner } from "./Spinner";

interface ClientAppRow {
  id: string;
  trackingCode: string;
  serviceName: string;
  status: ApplicationStatus;
  invoiceAmount: string | null;
  approvalNotes: string | null;
  documentsCount: number;
}

interface ClientFlightRow {
  id: string;
  trackingCode: string;
  origin: string;
  destination: string;
  status: FlightStatus;
  invoiceAmount: string | null;
  proposedItinerary: string | null;
  approvalNotes: string | null;
}

interface PackageData {
  packageCode: string | null;
  currency: string;
  bundleOverrideAmount: string | null;
  paymentInstructions: string | null;
  invoiceUrl: string | null;
  approvalSummary: string | null;
  isPaid: boolean;
}

export function AdminClientPackageForm({
  clientId,
  applications,
  flights,
  pkg,
}: {
  clientId: string;
  applications: ClientAppRow[];
  flights: ClientFlightRow[];
  pkg: PackageData;
}) {
  const router = useRouter();
  const [appState, setAppState] = useState(
    applications.map((a) => ({
      id: a.id,
      trackingCode: a.trackingCode,
      serviceName: a.serviceName,
      documentsCount: a.documentsCount,
      status: a.status,
      invoiceAmount: a.invoiceAmount || "",
      approvalNotes: a.approvalNotes || "",
    }))
  );

  const [flightState, setFlightState] = useState(
    flights.map((f) => ({
      id: f.id,
      trackingCode: f.trackingCode,
      origin: f.origin,
      destination: f.destination,
      status: f.status,
      invoiceAmount: f.invoiceAmount || "",
      proposedItinerary: f.proposedItinerary || "",
      approvalNotes: f.approvalNotes || "",
    }))
  );

  const [currency, setCurrency] = useState(pkg.currency || "USD");
  const [bundleOverrideAmount, setBundleOverrideAmount] = useState(
    pkg.bundleOverrideAmount || ""
  );
  const [approvalSummary, setApprovalSummary] = useState(
    pkg.approvalSummary || ""
  );
  const [paymentInstructions, setPaymentInstructions] = useState(
    pkg.paymentInstructions || ""
  );
  const [invoiceUrl, setInvoiceUrl] = useState(pkg.invoiceUrl || "");
  const [isPaid, setIsPaid] = useState(pkg.isPaid);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const autoSum = useMemo(() => {
    const appTotal = appState.reduce(
      (sum, a) => sum + (parseMoneyAmount(a.invoiceAmount) || 0),
      0
    );
    const flTotal = flightState.reduce(
      (sum, f) => sum + (parseMoneyAmount(f.invoiceAmount) || 0),
      0
    );
    return appTotal + flTotal;
  }, [appState, flightState]);

  const overrideNum = parseMoneyAmount(bundleOverrideAmount);
  const effectiveTotal = overrideNum !== null ? overrideNum : autoSum;

  async function save(mode: "save" | "approveAll" | "clearAll") {
    const approveAll = mode === "approveAll";
    const clearAll = mode === "clearAll";
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      const nextSummary =
        approveAll && !approvalSummary.trim()
          ? "Your passport and flight requests have been reviewed and approved together. Review your combined invoice below."
          : approvalSummary;

      if (approveAll) {
        setAppState((prev) =>
          prev.map((a) => ({ ...a, status: ApplicationStatus.APPROVED }))
        );
        setFlightState((prev) =>
          prev.map((f) => ({ ...f, status: FlightStatus.APPROVED }))
        );
        if (!approvalSummary.trim()) setApprovalSummary(nextSummary);
      } else if (clearAll) {
        setAppState((prev) =>
          prev.map((a) => ({ ...a, status: ApplicationStatus.COMPLETED }))
        );
        setFlightState((prev) =>
          prev.map((f) => ({ ...f, status: FlightStatus.COMPLETED }))
        );
      }

      const res = await fetch(`/api/admin/clients/${clientId}/package`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approveAll,
          clearAll,
          currency,
          bundleOverrideAmount,
          approvalSummary: nextSummary,
          paymentInstructions,
          invoiceUrl,
          isPaid: clearAll ? true : isPaid,
          applications: appState.map((a) => ({
            id: a.id,
            status: a.status,
            invoiceAmount: a.invoiceAmount,
            approvalNotes: a.approvalNotes,
          })),
          flights: flightState.map((f) => ({
            id: f.id,
            status: f.status,
            invoiceAmount: f.invoiceAmount,
            proposedItinerary: f.proposedItinerary,
            approvalNotes: f.approvalNotes,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save package updates.");
        return;
      }

      setMessage(
        clearAll
          ? "Client files cleared and marked Completed. They can now submit a new passport or flight request."
          : approveAll
          ? "All passport & flight items approved and combined invoice published to the client's portal."
          : "Combined package pricing and statuses saved."
      );
      router.refresh();
    } catch {
      setError("Network error saving combined package.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* LEFT: PASSPORT & FLIGHT LINE ITEMS */}
      <div className="lg:col-span-7 space-y-6">
        {/* Passport Applications */}
        <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="px-6 py-4 bg-paper-deep border-b border-stone-line flex items-center justify-between">
            <div className="flex items-center gap-2 text-navy">
              <BookOpen className="w-4 h-4 text-burgundy" />
              <h2 className="font-serif text-[22px]">
                Passport &amp; Visa Applications ({appState.length})
              </h2>
            </div>
          </div>

          {appState.length === 0 ? (
            <p className="p-6 text-[14px] text-ink-muted">
              This client has no passport or visa applications yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-subtle">
              {appState.map((app, idx) => (
                <div key={app.id} className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[12px] font-semibold text-burgundy">
                        {app.trackingCode}
                      </span>
                      <h3 className="font-serif text-[20px] text-navy">
                        {app.serviceName}
                      </h3>
                    </div>
                    <Link
                      href={`/admin/applications/${app.id}`}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy"
                    >
                      <span>Audit Docs ({app.documentsCount})</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] text-ink-muted mb-1">
                        Status
                      </label>
                      <select
                        value={app.status}
                        onChange={(e) =>
                          setAppState((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    status: e.target.value as ApplicationStatus,
                                  }
                                : item
                            )
                          )
                        }
                        className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                      >
                        {Object.values(ApplicationStatus).map((st) => (
                          <option key={st} value={st}>
                            {APPLICATION_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[12px] text-ink-muted mb-1">
                        Passport Price ({currency})
                      </label>
                      <input
                        type="text"
                        value={app.invoiceAmount}
                        onChange={(e) =>
                          setAppState((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, invoiceAmount: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="e.g., 650.00"
                        className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] font-mono text-navy"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] text-ink-muted mb-1">
                      Passport Approval Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={app.approvalNotes}
                      onChange={(e) =>
                        setAppState((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, approvalNotes: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Dispatch ETA or collection details..."
                      className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Flight Bookings */}
        <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="px-6 py-4 bg-paper-deep border-b border-stone-line flex items-center justify-between">
            <div className="flex items-center gap-2 text-navy">
              <Plane className="w-4 h-4 text-brass" />
              <h2 className="font-serif text-[22px]">
                Airline Bookings ({flightState.length})
              </h2>
            </div>
          </div>

          {flightState.length === 0 ? (
            <p className="p-6 text-[14px] text-ink-muted">
              This client has no airline booking requests yet.
            </p>
          ) : (
            <div className="divide-y divide-stone-subtle">
              {flightState.map((fl, idx) => (
                <div key={fl.id} className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-[12px] font-semibold text-burgundy">
                        {fl.trackingCode}
                      </span>
                      <h3 className="font-serif text-[20px] text-navy">
                        {fl.origin} &rarr; {fl.destination}
                      </h3>
                    </div>
                    <Link
                      href={`/admin/flights/${fl.id}`}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy"
                    >
                      <span>Full Flight Details</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[12px] text-ink-muted mb-1">
                        Status
                      </label>
                      <select
                        value={fl.status}
                        onChange={(e) =>
                          setFlightState((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    status: e.target.value as FlightStatus,
                                  }
                                : item
                            )
                          )
                        }
                        className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                      >
                        {Object.values(FlightStatus).map((st) => (
                          <option key={st} value={st}>
                            {FLIGHT_STATUS_META[st].label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[12px] text-ink-muted mb-1">
                        Flight Price ({currency})
                      </label>
                      <input
                        type="text"
                        value={fl.invoiceAmount}
                        onChange={(e) =>
                          setFlightState((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, invoiceAmount: e.target.value }
                                : item
                            )
                          )
                        }
                        placeholder="e.g., 1,180.00"
                        className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] font-mono text-navy"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[12px] text-ink-muted mb-1">
                      Proposed Flight Itinerary
                    </label>
                    <textarea
                      rows={2}
                      value={fl.proposedItinerary}
                      onChange={(e) =>
                        setFlightState((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, proposedItinerary: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Airline, flight numbers, dates, baggage..."
                      className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] text-ink-muted mb-1">
                      Flight Approval Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={fl.approvalNotes}
                      onChange={(e) =>
                        setFlightState((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, approvalNotes: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Seat hold or ticketing notes..."
                      className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* RIGHT: COMBINED ONE-PRICE TOTAL & ONE-CLICK APPROVE ALL */}
      <aside className="lg:col-span-5 lg:sticky lg:top-24">
        <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-1.5 bg-brass" />
          <div className="p-6 space-y-5">
            <div className="flex items-center gap-2 text-navy">
              <Receipt className="w-5 h-5 text-brass" />
              <h2 className="font-serif text-[24px]">
                Combined Invoice &amp; Approval
              </h2>
            </div>

            {/* Live Combined Total Preview */}
            <div className="p-4 bg-brass-soft border border-brass/60 rounded-[4px] space-y-1">
              <p className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[#6D5118]">
                {overrideNum !== null
                  ? "Custom Flat Package Price"
                  : "Auto-Calculated Combined Total"}
              </p>
              <p className="font-mono text-[28px] font-semibold text-navy tabular-nums">
                {currency} {formatMoneyAmount(effectiveTotal)}
              </p>
              {overrideNum !== null && autoSum > 0 && (
                <p className="text-[12px] text-[#6D5118]">
                  Itemized sum: {currency} {formatMoneyAmount(autoSum)}
                </p>
              )}
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => save("approveAll")}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 py-3 px-4 bg-verified text-paper text-[15px] font-semibold rounded-[4px] hover:opacity-95 disabled:opacity-65 cursor-pointer"
            >
              {saving ? <Spinner /> : <ShieldCheck className="w-4 h-4" />}
              <span>
                {saving
                  ? "Approving & publishing combined invoice..."
                  : "Approve Passport & Flight & Issue Combined Invoice"}
              </span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => save("clearAll")}
              className="w-full py-2.5 px-4 border border-stone-line bg-paper text-navy text-[13.5px] font-medium rounded-[4px] hover:border-navy transition-colors disabled:opacity-50 cursor-pointer"
            >
              Clear &amp; Mark Completed (Unlock New Submissions)
            </button>

            {error && (
              <div className="animate-notice-in flex items-start gap-2 p-3 rounded-[4px] border border-burgundy/40 bg-burgundy-soft text-burgundy text-[13.5px]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {message && (
              <div className="animate-notice-in flex items-start gap-2 p-3 rounded-[4px] border border-verified/40 bg-verified-soft text-verified text-[13.5px]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{message}</span>
              </div>
            )}

            <div className="space-y-4 pt-2 border-t border-stone-subtle">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="col-span-2">
                  <label className="block text-[12px] text-ink-muted mb-1">
                    Custom Bundle Price Override (Optional)
                  </label>
                  <input
                    type="text"
                    value={bundleOverrideAmount}
                    onChange={(e) => setBundleOverrideAmount(e.target.value)}
                    placeholder="Leave blank to auto-sum"
                    className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] font-mono text-navy"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-ink-muted mb-1">
                    Currency
                  </label>
                  <input
                    type="text"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] font-mono text-navy uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-navy mb-1">
                  Package Approval Summary (Shown at top of Client Portal)
                </label>
                <textarea
                  rows={2}
                  value={approvalSummary}
                  onChange={(e) => setApprovalSummary(e.target.value)}
                  placeholder="Both your Santorini Passport and flight booking are approved..."
                  className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-navy mb-1">
                  Shared Payment Instructions
                </label>
                <textarea
                  rows={3}
                  value={paymentInstructions}
                  onChange={(e) => setPaymentInstructions(e.target.value)}
                  placeholder="Wire transfer / bank details and package reference to quote..."
                  className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                />
              </div>

              <div>
                <label className="block text-[12px] text-ink-muted mb-1">
                  Hosted Combined Invoice Link (Optional)
                </label>
                <input
                  type="url"
                  value={invoiceUrl}
                  onChange={(e) => setInvoiceUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                />
              </div>

              <label className="inline-flex items-center gap-2.5 text-[14px] text-navy cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPaid}
                  onChange={(e) => setIsPaid(e.target.checked)}
                  className="w-4 h-4 accent-navy"
                />
                <span>Mark Combined Invoice as Paid</span>
              </label>

              <button
                type="button"
                disabled={saving}
                onClick={() => save("save")}
                className="w-full py-3 px-4 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors disabled:opacity-60 cursor-pointer"
              >
                {saving ? "Saving..." : "Save Changes Without Changing Statuses"}
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
