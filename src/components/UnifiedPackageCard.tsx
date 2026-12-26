import React from "react";
import Link from "next/link";
import { CombinedBillingSummary } from "@/lib/billing";
import { buildMailtoUrl } from "@/lib/format";
import { StatusStamp } from "./StatusStamp";
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  Plane,
  BookOpen,
  Receipt,
  PackageCheck,
} from "lucide-react";

interface UnifiedPackageCardProps {
  summary: CombinedBillingSummary;
  supportEmail: string;
  clientName: string;
}

export function UnifiedPackageCard({
  summary,
  supportEmail,
  clientName,
}: UnifiedPackageCardProps) {
  if (!summary.hasAnyBillingOrApproval) {
    return null;
  }

  const refList = summary.items.map((i) => i.trackingCode).join(", ");
  const hasPassport = summary.items.some((i) => i.kind === "application");
  const hasFlight = summary.items.some((i) => i.kind === "flight");
  const hasBothTypes = hasPassport && hasFlight;

  const passportApproved = summary.items.some(
    (i) => i.kind === "application" && i.isApproved
  );
  const flightApproved = summary.items.some(
    (i) => i.kind === "flight" && i.isApproved
  );

  let congratsHeadline = "Your Application & Invoice Summary";
  if (passportApproved && flightApproved) {
    congratsHeadline =
      "Congratulations! Your flight and passport have been approved.";
  } else if (passportApproved) {
    congratsHeadline = "Congratulations! Your passport has been approved.";
  } else if (flightApproved) {
    congratsHeadline = "Congratulations! Your flight has been approved.";
  } else if (hasBothTypes) {
    congratsHeadline = "Your Travel Package & Combined Invoice";
  }

  const contactUrl = buildMailtoUrl(
    supportEmail,
    `Santorini Package Payment & Delivery Confirmation${
      summary.packageCode ? ` (${summary.packageCode})` : ""
    }`,
    `Hello Santorini Desk,\n\nI am ${clientName} writing regarding my ${
      hasBothTypes ? "approved flight ticket and passport delivery package" : "approved file"
    } (${refList})${
      summary.finalTotalDisplay
        ? ` — Total: ${summary.currency} ${summary.finalTotalDisplay}`
        : ""
    }.`
  );

  return (
    <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden shadow-[0_12px_32px_rgba(14,27,51,0.07)]">
      {/* Top Banner */}
      <div className="px-5 sm:px-7 py-5 bg-navy text-paper flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1 max-w-2xl">
          {summary.packageCode && (
            <p className="font-mono text-[11.5px] text-brass-light tracking-[0.08em] uppercase">
              PACKAGE · {summary.packageCode}
            </p>
          )}
          <h2 className="font-serif text-[24px] sm:text-[28px] leading-snug">
            {congratsHeadline}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {summary.isFullyApproved && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.07em] px-3 py-1 rounded-[3px] bg-verified text-paper font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {hasBothTypes ? "Flight & Passport Approved" : "Approved"}
            </span>
          )}
          {summary.isPaid && (
            <span className="font-mono text-[11.5px] uppercase tracking-[0.07em] px-3 py-1 rounded-[3px] border border-brass-light text-brass-light font-semibold">
              Paid
            </span>
          )}
        </div>
      </div>

      {/* Main Split Body */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-line">
        {/* LEFT: APPROVAL MESSAGE, PASSPORT PREVIEW & INCLUDED ITEMS */}
        <div className="lg:col-span-7 p-5 sm:p-7 space-y-5">
          {(passportApproved || flightApproved) && (
            <div className="p-4 sm:p-5 rounded-[4px] bg-verified-soft border border-verified/40 space-y-2">
              <div className="flex items-center gap-2 text-verified font-semibold text-[15px]">
                <PackageCheck className="w-5 h-5 shrink-0" />
                <span>
                  {passportApproved && flightApproved
                    ? "Congratulations — both your flight ticket and passport are approved"
                    : passportApproved
                    ? "Congratulations — your passport application is approved"
                    : "Congratulations — your international flight is approved"}
                </span>
              </div>
              <p className="text-[14.5px] text-navy leading-relaxed">
                {summary.approvalSummary ||
                  (passportApproved && flightApproved
                    ? "Everything has passed our team's review. Your combined invoice on the right covers Interpol and passport clearance, plus direct delivery of your physical Santorini Passport and confirmed flight ticket once payment is confirmed."
                    : passportApproved
                    ? "Your passport has passed review and is ready for dispatch. Your invoice on the right covers Interpol and passport clearance, plus direct delivery of your Santorini Passport once payment is confirmed."
                    : "Your flight itinerary has been reviewed and approved. Settle the invoice on the right so we can issue and deliver your official flight ticket.")}
              </p>
            </div>
          )}

          {summary.passportPreviewPath && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-stone-subtle">
              <img
                src={summary.passportPreviewPath}
                alt="Santorini Passport"
                className="w-24 h-28 object-cover object-center rounded-[4px] border border-stone-line shrink-0"
              />
              <div className="space-y-1">
                <p className="font-serif text-[20px] text-navy">
                  Santorini Passport &amp; Delivery Included
                </p>
                <p className="text-[13.5px] text-ink-muted leading-relaxed">
                  Your approved Santorini Passport can be used to travel to
                  any country and is prepared for secure courier delivery
                  directly to your address once payment is confirmed
                  {hasFlight
                    ? " alongside your confirmed airline e-ticket for departure on January 28th."
                    : "."}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-ink-muted">
              Included In Your Package ({summary.items.length})
            </h3>
            <ul className="divide-y divide-stone-subtle border border-stone-line rounded-[4px] bg-paper">
              {summary.items.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <Link
                    href={item.href}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-surface transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {item.kind === "flight" ? (
                        <Plane className="w-4 h-4 text-brass shrink-0 mt-1" />
                      ) : (
                        <BookOpen className="w-4 h-4 text-burgundy shrink-0 mt-1" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium text-[15px] text-navy leading-snug">
                          {item.label}
                        </p>
                        <p className="font-mono text-[12px] text-ink-muted mt-0.5">
                          {item.trackingCode} ·{" "}
                          {item.kind === "flight"
                            ? "Confirmed flight ticket"
                            : "Interpol & passport clearance, with direct delivery"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 pl-7 sm:pl-0">
                      <StatusStamp
                        label={
                          item.isApproved
                            ? "Approved"
                            : item.status.replace(/_/g, " ")
                        }
                        tone={item.isApproved ? "verified" : "navy"}
                      />
                      {item.amountDisplay && (
                        <span className="font-mono text-[14px] font-semibold text-navy tabular-nums">
                          {item.currency} {item.amountDisplay}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* RIGHT: COMBINED TOTAL PRICE + CLEAR EXPLANATION OF WHAT PAYMENT COVERS */}
        <div className="lg:col-span-5 p-5 sm:p-7 bg-paper/60 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-navy">
              <Receipt className="w-5 h-5 text-brass" />
              <h3 className="font-serif text-[23px]">Combined Invoice</h3>
            </div>

            {/* Crystal-Clear Statement of What They Are Paying For */}
            <div className="p-3.5 rounded-[4px] bg-surface border border-stone-line space-y-1.5 text-[13.5px]">
              <p className="font-semibold text-navy">What this payment covers:</p>
              <ul className="space-y-1 text-ink-muted">
                {hasPassport && (
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-navy">Interpol and passport clearance</strong>,
                      plus{" "}
                      <strong className="text-navy">direct delivery to you</strong>
                    </span>
                  </li>
                )}
                {hasFlight && (
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-0.5" />
                    <span>
                      Your <strong className="text-navy">confirmed flight ticket</strong>{" "}
                      for your approved itinerary
                    </span>
                  </li>
                )}
              </ul>
            </div>

            {summary.finalTotalDisplay ? (
              <div className="space-y-3">
                <dl className="space-y-2 text-[14px] pb-3 border-b border-stone-line">
                  {summary.items.map((item) => (
                    <div
                      key={`line-${item.kind}-${item.id}`}
                      className="flex items-start justify-between gap-4"
                    >
                      <dt className="text-ink-muted">
                        {item.kind === "flight"
                          ? `Flight Ticket (${item.label.replace(/^Flight:\s*/, "")})`
                          : `${item.label} (with delivery)`}
                      </dt>
                      <dd className="font-mono text-navy whitespace-nowrap tabular-nums">
                        {item.amountDisplay
                          ? `${item.currency} ${item.amountDisplay}`
                          : "Pending quote"}
                      </dd>
                    </div>
                  ))}
                  {summary.hasOverride && (
                    <div className="flex items-center justify-between gap-4 text-[13px] text-verified pt-1">
                      <dt>Combined Package Rate Applied</dt>
                      <dd className="font-mono">Bundle Pricing</dd>
                    </div>
                  )}
                </dl>

                <div className="p-4 bg-brass-soft border border-brass/60 rounded-[4px] flex items-baseline justify-between gap-3">
                  <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-[#6D5118] font-semibold">
                    {summary.isPaid
                      ? "Total Paid"
                      : "Outstanding clearance before flight"}
                  </span>
                  <span className="font-mono text-[26px] font-semibold text-navy tabular-nums">
                    {summary.currency} {summary.finalTotalDisplay}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-[14px] text-ink-muted leading-relaxed">
                Our team is finalizing your combined price. Once ready, your
                single total covering your passport delivery and flight ticket
                will appear right here.
              </p>
            )}

            {summary.paymentInstructions && (
              <div className="space-y-1 pt-1">
                <p className="font-mono text-[11.5px] uppercase tracking-[0.07em] text-ink-muted">
                  Payment Instructions
                </p>
                <p className="text-[14px] text-navy leading-relaxed whitespace-pre-line">
                  {summary.paymentInstructions}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            {summary.invoiceUrl && (
              <a
                href={summary.invoiceUrl}
                target="_blank"
                rel="noreferrer"
                className="min-h-[46px] flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open Official Invoice</span>
              </a>
            )}
            <a
              href={contactUrl}
              className={`min-h-[46px] flex items-center justify-center gap-2 w-full py-2.5 px-4 text-[14.5px] font-medium rounded-[4px] transition-colors ${
                summary.invoiceUrl
                  ? "border border-brass bg-surface text-navy hover:bg-brass-soft"
                  : "bg-navy text-paper hover:bg-navy-hover"
              }`}
            >
              <Mail className="w-4 h-4" />
              <span>Contact Us</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
