import React from "react";
import Link from "next/link";
import { CombinedBillingSummary } from "@/lib/billing";
import { buildMailtoUrl } from "@/lib/format";
import { StatusStamp } from "./StatusStamp";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Mail,
  Plane,
  Receipt,
  ShieldCheck,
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

  const clearanceHeading =
    passportApproved && flightApproved
      ? "Flight ticket & passport cleared for dispatch"
      : passportApproved
      ? "Passport dossier cleared for dispatch"
      : "International flight cleared for ticketing";

  const contactUrl = buildMailtoUrl(
    supportEmail,
    `Santorini Package Payment & Delivery Confirmation${
      summary.packageCode ? ` (${summary.packageCode})` : ""
    }`,
    `Hello Santorini Desk,\n\nI am ${clientName} writing regarding my ${
      hasBothTypes
        ? "approved flight ticket and passport delivery package"
        : "approved file"
    } (${refList})${
      summary.finalTotalDisplay
        ? ` — Total: ${summary.currency} ${summary.finalTotalDisplay}`
        : ""
    }.`
  );

  return (
    <section
      aria-label="Official Clearance and Combined Invoice"
      className="bg-surface rounded-[10px] overflow-hidden folio-shadow"
    >
      {/* Authoritative Consular Header Band (no eyebrow kicker above heading) */}
      <div className="px-4 sm:px-8 py-5 sm:py-6 bg-navy text-paper security-watermark-dark border-b border-brass/40 flex flex-col md:flex-row md:items-start justify-between gap-3.5 sm:gap-4">
        <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
          <h2 className="font-serif text-[23px] sm:text-[30px] leading-[1.18] sm:leading-[1.16] tracking-[-0.02em] text-paper">
            {congratsHeadline}
          </h2>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-paper/80">
            {summary.packageCode && (
              <span className="font-mono tracking-[0.06em] text-brass-light">
                Package {summary.packageCode}
              </span>
            )}
            <span className="tabular-nums">
              {summary.items.length}{" "}
              {summary.items.length === 1 ? "file included" : "files included"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 md:pt-1">
          {summary.isFullyApproved && (
            <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.06em] px-3 py-1.5 rounded-[4px] bg-verified text-paper font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {hasBothTypes ? "Flight & Passport Approved" : "Approved"}
              </span>
            </span>
          )}
          {summary.isPaid && (
            <span className="inline-flex items-center font-mono text-[11.5px] uppercase tracking-[0.06em] px-3 py-1.5 rounded-[4px] ring-1 ring-inset ring-brass-light/70 text-brass-light font-semibold">
              Paid
            </span>
          )}
        </div>
      </div>

      {/* Main Folio Split: Clearance & Manifest (left) | Consular Ledger (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-stone-subtle">
        {/* LEFT COLUMN: CLEARANCE SUMMARY, PASSPORT VISUAL & PACKAGE MANIFEST */}
        <div className="lg:col-span-7 p-4 sm:p-8 space-y-5 sm:space-y-7">
          {(passportApproved || flightApproved) && (
            <div className="p-4 sm:p-5 rounded-[6px] bg-verified-soft/75 ring-1 ring-inset ring-verified/22 space-y-1.5 sm:space-y-2">
              <div className="flex items-center gap-2 text-[#154C3C] font-semibold text-[14px] sm:text-[14.5px]">
                <ShieldCheck className="w-4.5 h-4.5 shrink-0" />
                <span>{clearanceHeading}</span>
              </div>
              <p className="text-[14px] sm:text-[14.5px] text-navy leading-[1.6] max-w-[65ch]">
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
            <div className="rounded-[8px] bg-paper/85 ring-1 ring-inset ring-stone-subtle p-4 sm:rounded-none sm:bg-transparent sm:ring-0 sm:p-0 sm:pt-1 grid grid-cols-[76px_1fr] sm:grid-cols-[112px_1fr] gap-x-4 sm:gap-x-5 gap-y-3 sm:gap-y-1.5 items-center">
              <img
                src={summary.passportPreviewPath}
                alt="Santorini Passport"
                className="w-[76px] h-[92px] sm:w-28 sm:h-32 sm:row-span-2 object-cover object-center rounded-[6px] ring-1 ring-inset ring-black/12 shadow-[0_6px_16px_rgba(14,27,51,0.12)]"
              />
              <div className="min-w-0 space-y-1 sm:self-end">
                <h3 className="font-serif text-[19px] sm:text-[21px] tracking-[-0.015em] text-navy leading-snug">
                  Santorini Passport &amp; Delivery Included
                </h3>
                <p className="text-[12px] font-medium text-[#5E4514] sm:hidden">
                  Worldwide travel · Direct courier
                </p>
              </div>
              <p className="col-span-2 sm:col-span-1 sm:self-start text-[13.5px] sm:text-[14px] text-ink-muted leading-[1.6] max-w-[54ch]">
                Your approved Santorini Passport can be used to travel to any
                country and is prepared for secure courier delivery directly
                to your address once payment is confirmed
                {hasFlight
                  ? " alongside your confirmed airline e-ticket for departure on January 28th."
                  : "."}
              </p>
            </div>
          )}

          {/* Included Files Manifest — hairline rows, no nested card box */}
          <div className="space-y-3 pt-1">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-[13px] font-semibold text-navy tracking-[0.01em]">
                Included in your package
              </h3>
              <span className="font-mono text-[12px] text-ink-muted tabular-nums">
                {summary.items.length}{" "}
                {summary.items.length === 1 ? "item" : "items"}
              </span>
            </div>

            <ul className="divide-y divide-stone-subtle border-y border-stone-subtle">
              {summary.items.map((item) => (
                <li key={`${item.kind}-${item.id}`}>
                  <Link
                    href={item.href}
                    className="group py-4 px-2 -mx-2 rounded-[6px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-paper/90 transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="w-9 h-9 rounded-[6px] bg-paper-deep flex items-center justify-center shrink-0 mt-0.5">
                        {item.kind === "flight" ? (
                          <Plane className="w-4 h-4 text-brass" />
                        ) : (
                          <BookOpen className="w-4 h-4 text-burgundy" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="font-medium text-[15px] text-navy leading-snug group-hover:text-navy-hover">
                          {item.label}
                        </p>
                        <p className="text-[13px] text-ink-muted mt-0.5 leading-snug">
                          <span className="font-mono text-[12px] text-burgundy/90 font-medium">
                            {item.trackingCode}
                          </span>
                          {" — "}
                          {item.kind === "flight"
                            ? "Confirmed flight ticket"
                            : "Interpol & passport clearance, with direct delivery"}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-x-3 gap-y-2 shrink-0 w-full sm:w-auto pt-1 sm:pt-0">
                      <StatusStamp
                        label={
                          item.isApproved
                            ? "Approved"
                            : item.status.replace(/_/g, " ")
                        }
                        tone={item.isApproved ? "verified" : "navy"}
                      />
                      <div className="flex items-center gap-2">
                        {item.amountDisplay && (
                          <span className="font-mono text-[14px] font-semibold text-navy tabular-nums whitespace-nowrap">
                            {item.currency} {item.amountDisplay}
                          </span>
                        )}
                        <ArrowUpRight className="w-4 h-4 text-brass shrink-0" />
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* RIGHT COLUMN: CONSULAR STATEMENT OF ACCOUNT */}
        <div className="lg:col-span-5 p-4 sm:p-8 bg-paper-deep/55 flex flex-col justify-between gap-5 sm:gap-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-navy">
                <Receipt className="w-5 h-5 text-brass shrink-0" />
                <h3 className="font-serif text-[23px] tracking-[-0.015em] leading-none">
                  Combined Invoice
                </h3>
              </div>
              {summary.isPaid && (
                <StatusStamp label="Paid" tone="verified" size="sm" />
              )}
            </div>

            {/* Coverage list — hairline separated, no nested card box */}
            <div className="pb-5 border-b border-stone-line/85 space-y-2.5 text-[13.5px]">
              <p className="font-semibold text-navy">
                What this payment covers
              </p>
              <ul className="space-y-2 text-ink-muted leading-snug">
                {hasPassport && (
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-medium text-navy">
                        Interpol and passport clearance
                      </strong>
                      , plus{" "}
                      <strong className="font-medium text-navy">
                        direct delivery to you
                      </strong>
                    </span>
                  </li>
                )}
                {hasFlight && (
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-verified shrink-0 mt-0.5" />
                    <span>
                      Your{" "}
                      <strong className="font-medium text-navy">
                        confirmed flight ticket
                      </strong>{" "}
                      for your approved itinerary
                    </span>
                  </li>
                )}
              </ul>
            </div>

            {/* Statement Breakdown & Total */}
            {summary.finalTotalDisplay ? (
              <div className="space-y-5 pt-0.5">
                <dl className="space-y-2.5 text-[14px]">
                  {summary.items.map((item) => (
                    <div
                      key={`line-${item.kind}-${item.id}`}
                      className="flex items-baseline justify-between gap-4"
                    >
                      <dt className="text-ink-muted leading-snug">
                        {item.kind === "flight"
                          ? `Flight Ticket (${item.label.replace(
                              /^Flight:\s*/,
                              ""
                            )})`
                          : `${item.label} (with delivery)`}
                      </dt>
                      <dd className="font-mono text-[13.5px] text-navy whitespace-nowrap tabular-nums">
                        {item.amountDisplay
                          ? `${item.currency} ${item.amountDisplay}`
                          : ["PAYMENT_CONFIRMED", "TICKETED", "COMPLETED"].includes(
                              item.status
                            )
                          ? "Paid"
                          : "Pending quote"}
                      </dd>
                    </div>
                  ))}
                  {summary.hasOverride && (
                    <div className="flex items-center justify-between gap-4 text-[13px] text-[#154C3C] pt-1">
                      <dt className="font-medium">
                        Combined Package Rate Applied
                      </dt>
                      <dd className="font-mono text-[12px]">Bundle Pricing</dd>
                    </div>
                  )}
                </dl>

                {/* Ledger Total anchored by fine brass rule */}
                <div className="pt-4 border-t-2 border-brass/75 space-y-1">
                  <p className="text-[12.5px] font-medium text-[#5E4514]">
                    {summary.isPaid
                      ? "Total paid"
                      : "Outstanding clearance before flight"}
                  </p>
                  <p className="font-mono text-[28px] sm:text-[31px] font-semibold tracking-[-0.02em] text-navy tabular-nums leading-tight">
                    {summary.currency} {summary.finalTotalDisplay}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-[14px] text-ink-muted leading-[1.6]">
                Our team is finalizing your combined price. Once ready, your
                single total covering your passport delivery and flight ticket
                will appear right here.
              </p>
            )}

            {summary.paymentInstructions && (
              <div className="pt-4 border-t border-stone-line/85 space-y-1.5">
                <p className="text-[12.5px] font-semibold text-navy">
                  Payment instructions
                </p>
                <p className="text-[13.5px] text-navy/90 leading-[1.6] whitespace-pre-line">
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
                className="min-h-[46px] flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-navy text-paper text-[14.5px] font-medium rounded-[6px] hover:bg-navy-hover active:scale-[0.98] transition-[transform,background-color] duration-150"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <span>Open Official Invoice</span>
              </a>
            )}
            <a
              href={contactUrl}
              className={`min-h-[46px] flex items-center justify-center gap-2 w-full py-2.5 px-4 text-[14.5px] font-medium rounded-[6px] active:scale-[0.98] transition-[transform,background-color,border-color] duration-150 ${
                summary.invoiceUrl
                  ? "border border-stone-line bg-surface text-navy hover:border-brass hover:bg-brass-soft/50"
                  : "bg-navy text-paper hover:bg-navy-hover"
              }`}
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>Contact Us</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
