"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ApplicationStatus, DocumentStatus } from "@prisma/client";
import {
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Check,
  RotateCcw,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { StatusStamp } from "./StatusStamp";
import { Spinner } from "./Spinner";
import {
  APPLICATION_STATUS_META,
  DOCUMENT_STATUS_META,
  formatBytes,
} from "@/lib/format";

interface AdminDoc {
  id: string;
  label: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  status: DocumentStatus;
  reviewerNote: string | null;
}

interface AdminApplicationData {
  id: string;
  trackingCode: string;
  status: ApplicationStatus;
  publicStatusNote: string | null;
  invoiceReference: string | null;
  invoiceAmount: string | null;
  invoiceCurrency: string;
  invoiceUrl: string | null;
  paymentInstructions: string | null;
  approvalNotes: string | null;
  approvalDocumentUrl: string | null;
  internalNotes: string | null;
}

export function AdminDocumentReviewer({ documents }: { documents: AdminDoc[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>(
    Object.fromEntries(documents.map((d) => [d.id, d.reviewerNote || ""]))
  );

  async function updateDoc(docId: string, status: DocumentStatus) {
    setBusyId(docId);
    try {
      await fetch(`/api/admin/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          reviewerNote: notes[docId] || "",
        }),
      });
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
      <div className="px-6 py-4 bg-paper-deep border-b border-stone-line flex items-center justify-between">
        <h2 className="font-serif text-[22px] text-navy">
          Submitted Documents Audit
        </h2>
        <span className="font-mono text-[12px] text-ink-muted tabular-nums">
          {documents.length} file{documents.length === 1 ? "" : "s"}
        </span>
      </div>

      {documents.length === 0 ? (
        <div className="p-6 text-[14px] text-ink-muted">
          No documents uploaded yet by this applicant.
        </div>
      ) : (
        <ul className="divide-y divide-stone-subtle">
          {documents.map((doc) => {
            const meta = DOCUMENT_STATUS_META[doc.status];
            const isImage = doc.mimeType.startsWith("image/");
            return (
              <li key={doc.id} className="p-5 sm:px-6 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    {isImage && (
                      <a
                        href={`/api/documents/${doc.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0"
                      >
                        <img
                          src={`/api/documents/${doc.id}`}
                          alt={doc.label}
                          className="w-20 h-20 object-cover rounded-[4px] border border-stone-line bg-paper-deep"
                        />
                      </a>
                    )}
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-[15px] text-navy">
                          {doc.label}
                        </span>
                        <StatusStamp label={meta.stamp} tone={meta.tone} />
                      </div>
                      <p className="font-mono text-[12px] text-ink-muted truncate">
                        {doc.fileName} · {formatBytes(doc.sizeBytes)}
                      </p>
                      <div className="flex items-center gap-3 pt-1">
                        <a
                          href={`/api/documents/${doc.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[13px] font-medium text-navy underline underline-offset-4 decoration-brass hover:text-burgundy"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Open full file</span>
                        </a>
                        <a
                          href={`/api/documents/${doc.id}?download=1`}
                          className="text-[13px] text-ink-muted hover:text-navy"
                        >
                          Download
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === doc.id}
                      onClick={() => updateDoc(doc.id, DocumentStatus.VERIFIED)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-verified text-paper text-[13px] font-medium rounded-[4px] hover:opacity-95 disabled:opacity-60 cursor-pointer"
                    >
                      {busyId === doc.id ? (
                        <Spinner className="w-3.5 h-3.5" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      <span>{busyId === doc.id ? "Updating..." : "Verify"}</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === doc.id}
                      onClick={() =>
                        updateDoc(doc.id, DocumentStatus.REUPLOAD_REQUIRED)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-burgundy/60 text-burgundy bg-burgundy-soft text-[13px] font-medium rounded-[4px] hover:bg-burgundy hover:text-paper transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Flag Re-upload</span>
                    </button>
                  </div>
                </div>

                <div>
                  <input
                    type="text"
                    value={notes[doc.id] || ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [doc.id]: e.target.value }))
                    }
                    placeholder="Optional note shown to client if flagging re-upload (e.g., Photo is blurry, please upload clear scan)"
                    className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function AdminApplicationReviewForm({
  application,
}: {
  application: AdminApplicationData;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<ApplicationStatus>(application.status);
  const [publicStatusNote, setPublicStatusNote] = useState(
    application.publicStatusNote || ""
  );
  const [invoiceReference, setInvoiceReference] = useState(
    application.invoiceReference ||
      `INV-${application.trackingCode.replace("SNT-", "")}`
  );
  const [invoiceAmount, setInvoiceAmount] = useState(
    application.invoiceAmount || ""
  );
  const [invoiceCurrency, setInvoiceCurrency] = useState(
    application.invoiceCurrency || "USD"
  );
  const [invoiceUrl, setInvoiceUrl] = useState(application.invoiceUrl || "");
  const [paymentInstructions, setPaymentInstructions] = useState(
    application.paymentInstructions || ""
  );
  const [approvalNotes, setApprovalNotes] = useState(
    application.approvalNotes || ""
  );
  const [approvalDocumentUrl, setApprovalDocumentUrl] = useState(
    application.approvalDocumentUrl || ""
  );
  const [internalNotes, setInternalNotes] = useState(
    application.internalNotes || ""
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function savePatch(overrideStatus?: ApplicationStatus, noteOverride?: string) {
    setError(null);
    setMessage(null);
    setSaving(true);
    const nextStatus = overrideStatus || status;
    const nextPublicNote =
      noteOverride !== undefined ? noteOverride : publicStatusNote;

    if (overrideStatus) setStatus(overrideStatus);
    if (noteOverride !== undefined) setPublicStatusNote(noteOverride);

    try {
      const res = await fetch(`/api/admin/applications/${application.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          publicStatusNote: nextPublicNote,
          invoiceReference,
          invoiceAmount,
          invoiceCurrency,
          invoiceUrl,
          paymentInstructions,
          approvalNotes,
          approvalDocumentUrl,
          internalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update dossier.");
        return;
      }
      setMessage(
        `Saved — status is now "${APPLICATION_STATUS_META[nextStatus].label}" and visible in the client's portal.`
      );
      router.refresh();
    } catch {
      setError("Network error while saving changes.");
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
            Officer Decision &amp; Invoice Desk
          </h2>
          <p className="text-[13.5px] text-ink-muted">
            Changes save directly to PostgreSQL and appear instantly when the
            client logs into their portal.
          </p>
        </div>

        {/* ONE-CLICK QUICK APPROVAL & STATUS ACTIONS */}
        <div className="space-y-2.5 p-4 bg-paper border border-stone-line rounded-[4px]">
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            One-Click Desk Decisions
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                savePatch(
                  ApplicationStatus.APPROVED,
                  publicStatusNote ||
                    "Your application has been formally reviewed and approved by the Santorini consular desk."
                )
              }
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-verified text-paper text-[14px] font-semibold rounded-[4px] hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Approve Application</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() =>
                savePatch(
                  ApplicationStatus.INVOICE_SENT,
                  publicStatusNote ||
                    "Your documents passed initial review. Your official invoice and payment instructions are now ready below."
                )
              }
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-brass-soft border border-brass text-[#73571E] text-[13px] font-medium rounded-[4px] hover:bg-brass hover:text-paper transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>Issue Invoice</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => savePatch(ApplicationStatus.PAYMENT_CONFIRMED)}
              className="py-2 px-3 border border-navy text-navy text-[13px] font-medium rounded-[4px] hover:bg-navy hover:text-paper transition-colors disabled:opacity-50 cursor-pointer"
            >
              Confirm Paid
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => savePatch(ApplicationStatus.ACTION_REQUIRED)}
              className="py-2 px-3 border border-burgundy/60 bg-burgundy-soft text-burgundy text-[13px] font-medium rounded-[4px] hover:bg-burgundy hover:text-paper transition-colors disabled:opacity-50 cursor-pointer"
            >
              Request Action
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => savePatch(ApplicationStatus.COMPLETED)}
              className="py-2 px-3 border border-stone-line bg-surface text-navy text-[13px] font-medium rounded-[4px] hover:border-navy transition-colors disabled:opacity-50 cursor-pointer"
            >
              Mark Completed
            </button>
          </div>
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
            <label htmlFor="adm-status" className="block text-[12.5px] font-medium text-navy mb-1">
              Dossier Status
            </label>
            <select
              id="adm-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] text-navy"
            >
              {Object.values(ApplicationStatus).map((st) => (
                <option key={st} value={st}>
                  {APPLICATION_STATUS_META[st].label} ({st})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="adm-pubnote" className="block text-[12.5px] font-medium text-navy mb-1">
              Client-Facing Status Note (Visible in Client Portal)
            </label>
            <textarea
              id="adm-pubnote"
              rows={3}
              value={publicStatusNote}
              onChange={(e) => setPublicStatusNote(e.target.value)}
              placeholder="Write a clear update shown at the top of the client's dossier..."
              className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] text-navy"
            />
          </div>

          <div className="pt-3 border-t border-stone-subtle space-y-3">
            <p className="font-mono text-[11.5px] uppercase tracking-wider text-brass font-semibold">
              Invoice &amp; Payment Details (Visible to Client)
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className="block text-[12px] text-ink-muted mb-1">Amount</label>
                <input
                  type="text"
                  value={invoiceAmount}
                  onChange={(e) => setInvoiceAmount(e.target.value)}
                  placeholder="e.g., 650.00"
                  className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] font-mono text-navy"
                />
              </div>
              <div>
                <label className="block text-[12px] text-ink-muted mb-1">Currency</label>
                <input
                  type="text"
                  value={invoiceCurrency}
                  onChange={(e) => setInvoiceCurrency(e.target.value)}
                  placeholder="USD"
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
              <label className="block text-[12px] text-ink-muted mb-1">
                Payment Instructions (Bank details, wire info, or email confirmation)
              </label>
              <textarea
                rows={3}
                value={paymentInstructions}
                onChange={(e) => setPaymentInstructions(e.target.value)}
                placeholder="Account name, bank transfer details, reference to include..."
                className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
              />
            </div>

            <div>
              <label className="block text-[12px] text-ink-muted mb-1">
                Hosted Invoice / Payment Link URL (Optional)
              </label>
              <input
                type="url"
                value={invoiceUrl}
                onChange={(e) => setInvoiceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-stone-subtle space-y-3">
            <p className="font-mono text-[11.5px] uppercase tracking-wider text-verified font-semibold">
              Approval &amp; Next Steps (Visible to Client)
            </p>
            <div>
              <label className="block text-[12px] text-ink-muted mb-1">
                Approval Instructions / Delivery / Collection Details
              </label>
              <textarea
                rows={3}
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                placeholder="Courier dispatch ETA, embassy appointment date, or collection instructions..."
                className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
              />
            </div>
            <div>
              <label className="block text-[12px] text-ink-muted mb-1">
                Approval Letter / Receipt URL (Optional)
              </label>
              <input
                type="url"
                value={approvalDocumentUrl}
                onChange={(e) => setApprovalDocumentUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[13.5px] text-navy"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-stone-subtle">
            <label className="block text-[12px] font-medium text-ink-muted mb-1">
              Private Internal Staff Notes (Never shown to client)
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
            <span>{saving ? "Saving updates to client portal..." : "Save Dossier Updates"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
