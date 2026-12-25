"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { FlightStatus } from "@prisma/client";
import { AlertCircle, CheckCircle2, Receipt, ShieldCheck, Ticket } from "lucide-react";
import { FLIGHT_STATUS_META } from "@/lib/format";
import { Spinner } from "./Spinner";

interface AdminFlightData {
  id: string;
  trackingCode: string;
  status: FlightStatus;
  publicStatusNote: string | null;
  proposedItinerary: string | null;
  invoiceReference: string | null;
  invoiceAmount: string | null;
  invoiceCurrency: string;
  invoiceUrl: string | null;
  paymentInstructions: string | null;
  approvalNotes: string | null;
  eticketUrl: string | null;
  internalNotes: string | null;
}

export function AdminFlightReviewForm({ flight }: { flight: AdminFlightData }) {
  const router = useRouter();
  const [status, setStatus] = useState<FlightStatus>(flight.status);
  const [publicStatusNote, setPublicStatusNote] = useState(
    flight.publicStatusNote || ""
  );
  const [proposedItinerary, setProposedItinerary] = useState(
    flight.proposedItinerary || ""
  );
  const [invoiceReference, setInvoiceReference] = useState(
    flight.invoiceReference ||
      `INV-${flight.trackingCode.replace("SNT-", "")}`
  );
  const [invoiceAmount, setInvoiceAmount] = useState(flight.invoiceAmount || "");
  const [invoiceCurrency, setInvoiceCurrency] = useState(
    flight.invoiceCurrency || "USD"
  );
  const [invoiceUrl, setInvoiceUrl] = useState(flight.invoiceUrl || "");
  const [paymentInstructions, setPaymentInstructions] = useState(
    flight.paymentInstructions || ""
  );
  const [approvalNotes, setApprovalNotes] = useState(
    flight.approvalNotes || ""
  );
  const [eticketUrl, setEticketUrl] = useState(flight.eticketUrl || "");
  const [internalNotes, setInternalNotes] = useState(flight.internalNotes || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function savePatch(overrideStatus?: FlightStatus) {
    setError(null);
    setMessage(null);
    setSaving(true);
    const nextStatus = overrideStatus || status;
    if (overrideStatus) setStatus(overrideStatus);

    try {
      const res = await fetch(`/api/admin/flights/${flight.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          publicStatusNote,
          proposedItinerary,
          invoiceReference,
          invoiceAmount,
          invoiceCurrency,
          invoiceUrl,
          paymentInstructions,
          approvalNotes,
          eticketUrl,
          internalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update flight booking.");
        return;
      }
      setMessage(
        `Saved — flight booking status is now "${FLIGHT_STATUS_META[nextStatus].label}".`
      );
      router.refresh();
    } catch {
      setError("Network error while saving flight update.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
      <div className="h-1.5 bg-navy" />
      <div className="p-6 space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-[24px] text-navy">
            Fare Quote, Invoice &amp; Ticketing
          </h2>
          <p className="text-[13.5px] text-ink-muted">
            Post the proposed itinerary, fare invoice, or e-ticket directly to
            the client&apos;s portal.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 bg-paper border border-stone-line rounded-[4px]">
          <button
            type="button"
            disabled={saving}
            onClick={() => savePatch(FlightStatus.APPROVED)}
            className="sm:col-span-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-verified text-paper text-[14px] font-semibold rounded-[4px] hover:opacity-95 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Approve Flight Booking</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => savePatch(FlightStatus.QUOTE_AND_INVOICE_SENT)}
            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-brass-soft border border-brass text-[#73571E] text-[13px] font-medium rounded-[4px] hover:bg-brass hover:text-paper transition-colors cursor-pointer"
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Send Quote &amp; Invoice</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => savePatch(FlightStatus.TICKETED)}
            className="inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-navy text-paper text-[13px] font-medium rounded-[4px] hover:bg-navy-hover cursor-pointer"
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Mark Ticketed</span>
          </button>
        </div>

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

        <form
          onSubmit={(e) => {
            e.preventDefault();
            savePatch();
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-[12.5px] font-medium text-navy mb-1">
              Booking Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as FlightStatus)}
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] text-navy"
            >
              {Object.values(FlightStatus).map((st) => (
                <option key={st} value={st}>
                  {FLIGHT_STATUS_META[st].label} ({st})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-navy mb-1">
              Client-Facing Status Note
            </label>
            <textarea
              rows={2}
              value={publicStatusNote}
              onChange={(e) => setPublicStatusNote(e.target.value)}
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] text-navy"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-navy mb-1">
              Proposed Flight Itinerary (Airline, Flight Numbers, Times, Baggage)
            </label>
            <textarea
              rows={4}
              value={proposedItinerary}
              onChange={(e) => setProposedItinerary(e.target.value)}
              placeholder="Outbound: ...&#10;Return: ...&#10;Baggage included: ..."
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-2 border-t border-stone-subtle">
            <div className="col-span-2">
              <label className="block text-[12px] text-ink-muted mb-1">
                Quoted Fare Amount
              </label>
              <input
                type="text"
                value={invoiceAmount}
                onChange={(e) => setInvoiceAmount(e.target.value)}
                placeholder="1,180.00"
                className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] font-mono text-navy"
              />
            </div>
            <div>
              <label className="block text-[12px] text-ink-muted mb-1">Currency</label>
              <input
                type="text"
                value={invoiceCurrency}
                onChange={(e) => setInvoiceCurrency(e.target.value)}
                className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] font-mono text-navy uppercase"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] text-ink-muted mb-1">Invoice Reference</label>
            <input
              type="text"
              value={invoiceReference}
              onChange={(e) => setInvoiceReference(e.target.value)}
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] font-mono text-navy"
            />
          </div>

          <div>
            <label className="block text-[12px] text-ink-muted mb-1">Payment Instructions</label>
            <textarea
              rows={2}
              value={paymentInstructions}
              onChange={(e) => setPaymentInstructions(e.target.value)}
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
            />
          </div>

          <div>
            <label className="block text-[12px] text-ink-muted mb-1">Invoice Link URL (Optional)</label>
            <input
              type="url"
              value={invoiceUrl}
              onChange={(e) => setInvoiceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-verified mb-1">
              Approval &amp; Ticketing Notes (Visible to client once approved)
            </label>
            <textarea
              rows={2}
              value={approvalNotes}
              onChange={(e) => setApprovalNotes(e.target.value)}
              placeholder="Seat hold confirmation, ticketing window, or check-in instructions..."
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-verified mb-1">
              Issued E-Ticket Link URL (Shown to client once ticketed)
            </label>
            <input
              type="url"
              value={eticketUrl}
              onChange={(e) => setEticketUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
            />
          </div>

          <div>
            <label className="block text-[12px] text-ink-muted mb-1">
              Internal Notes (Staff Only)
            </label>
            <textarea
              rows={2}
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              className="w-full px-3 py-2 bg-paper-deep border border-stone-line rounded-[4px] text-[13.5px] text-navy"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 px-4 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover disabled:opacity-70 cursor-pointer inline-flex items-center justify-center gap-2"
          >
            {saving && <Spinner />}
            <span>{saving ? "Saving flight updates..." : "Save Flight Booking Updates"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
