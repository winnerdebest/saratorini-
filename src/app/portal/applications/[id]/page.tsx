import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { StatusStamp } from "@/components/StatusStamp";
import { UserAvatar } from "@/components/UserAvatar";
import { ClientDocumentsSection } from "@/components/DocumentReuploadCard";
import { requireUser } from "@/lib/auth";
import { getAgencySettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import {
  APPLICATION_STATUS_META,
  buildMailtoUrl,
  formatDate,
} from "@/lib/format";
import { computeCombinedBilling } from "@/lib/billing";
import { Role } from "@prisma/client";
import {
  ArrowLeft,
  CheckCircle2,
  Receipt,
  ExternalLink,
  Mail,
  FileCheck2,
  Check,
} from "lucide-react";

export const dynamic = "force-dynamic";

const MILESTONES = [
  { step: 1, label: "Submitted" },
  { step: 2, label: "Officer Review" },
  { step: 3, label: "Docs & Invoice" },
  { step: 4, label: "Approved" },
  { step: 5, label: "Completed" },
];

export default async function ClientApplicationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submitted?: string }>;
}) {
  const { id } = await params;
  const { submitted } = await searchParams;
  const [user, settings] = await Promise.all([
    requireUser(`/portal/applications/${id}`),
    getAgencySettings(),
  ]);

  const application = await prisma.application.findUnique({
    where: { id },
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
      documents: { orderBy: { createdAt: "asc" } },
    },
  });

  if (
    !application ||
    (application.userId !== user.id && user.role !== Role.ADMIN)
  ) {
    notFound();
  }

  const [ownerApps, ownerFlights, ownerPkg] = await Promise.all([
    prisma.application.findMany({
      where: { userId: application.userId },
      include: { service: true },
    }),
    prisma.flightBooking.findMany({ where: { userId: application.userId } }),
    prisma.billingPackage.findUnique({ where: { userId: application.userId } }),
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

  const meta = APPLICATION_STATUS_META[application.status];
  const hasInvoice = Boolean(
    application.invoiceAmount ||
      application.invoiceReference ||
      application.paymentInstructions ||
      application.invoiceUrl
  );
  const isApproved =
    application.status === "APPROVED" ||
    application.status === "PROCESSING" ||
    application.status === "READY_FOR_DELIVERY" ||
    application.status === "COMPLETED";
  const isDocsLocked =
    application.status === "APPROVED" ||
    application.status === "READY_FOR_DELIVERY" ||
    application.status === "COMPLETED" ||
    application.status === "CANCELLED";
  const showApprovalPanel = Boolean(
    isApproved || application.approvalNotes || application.approvalDocumentUrl
  );

  const contactEmailUrl = buildMailtoUrl(
    settings.supportEmail,
    `Application Inquiry: ${application.trackingCode} (${application.service.name})`,
    `Hello Santorini Desk,\n\nI am writing regarding my application ${application.trackingCode}.`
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
              <strong>Dossier lodged successfully.</strong> Reference{" "}
              <span className="font-mono font-semibold">{application.trackingCode}</span>{" "}
              has been queued for consular review. Log back in anytime to view
              your officer review, official invoice, and approval confirmation.
            </div>
          </div>
        )}

        {/* OFFICIAL DOSSIER HEADER */}
        <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-1.5 bg-burgundy" />
          <div className="p-5 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 border-b border-stone-subtle">
              <span className="font-mono text-[13px] font-semibold text-burgundy tracking-wider">
                FILE · {application.trackingCode}
              </span>
              <StatusStamp label={meta.stamp} tone={meta.tone} size="md" />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <UserAvatar
                userId={application.user.id}
                fullName={application.fullName}
                hasAvatar={Boolean(application.user.avatarStorageKey)}
                cacheKey={application.user.updatedAt}
                size="portrait"
                variant="portrait"
              />
              <div className="space-y-1.5 min-w-0">
                <h1 className="font-serif text-[28px] sm:text-[34px] text-navy leading-tight">
                  {application.service.name}
                </h1>
                <p className="text-[14.5px] text-navy font-medium">
                  {application.fullName}
                </p>
                <p className="text-[13.5px] text-ink-muted tabular-nums">
                  Submitted {formatDate(application.createdAt)} · Updated{" "}
                  {formatDate(application.updatedAt)}
                </p>
              </div>
            </div>

            {/* Progress Stepper */}
            {application.status !== "CANCELLED" && (
              <ol className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-5 border-t border-stone-subtle">
                {MILESTONES.map((m) => {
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

            {application.publicStatusNote && (
              <div className="p-4 bg-paper border border-stone-line rounded-[4px] text-[14.5px] text-navy leading-relaxed">
                <p className="font-mono text-[11.5px] uppercase tracking-wider text-ink-muted mb-1">
                  Consular Officer Update
                </p>
                <p>{application.publicStatusNote}</p>
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT MAIN COLUMN */}
          <div className="lg:col-span-8 space-y-8">
            {/* CONDITIONAL SANTORINI PASSPORT VISUAL (ONLY FOR SANTORINI PASSPORT) */}
            {application.service.showPassportVisual &&
              application.service.passportVisualPath && (
                <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-5 bg-paper-deep">
                    <img
                      src={application.service.passportVisualPath}
                      alt="Santorini Passport"
                      className="w-full h-full object-cover object-center aspect-[4/4.4]"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 flex flex-col justify-center space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <StatusStamp label="SANTORINI PASSPORT" tone="navy" />
                      {isApproved && <StatusStamp label="ISSUANCE APPROVED" tone="verified" />}
                    </div>
                    <h2 className="font-serif text-[24px] text-navy leading-snug">
                      {isApproved
                        ? "Your Santorini Passport Dossier Is Approved"
                        : "Santorini Passport Issuance File"}
                    </h2>
                    <p className="text-[14px] text-ink-muted leading-relaxed">
                      Holder: <strong className="text-navy">{application.fullName}</strong> (
                      {application.nationality}).{" "}
                      This passport may be used for travel to other participating
                      countries, subject to destination entry requirements.{" "}
                      {isApproved
                        ? "See your approval & next-step instructions below for booklet dispatch or private desk collection."
                        : "Your consular desk officer is reviewing your submitted records and portrait ahead of formal approval."}
                    </p>
                  </div>
                </section>
              )}

            {/* APPROVAL & NEXT STEPS PANEL */}
            {showApprovalPanel && (
              <section className="bg-verified-soft border border-verified/40 rounded-[6px] p-6 sm:p-7 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-verified">
                    <FileCheck2 className="w-5 h-5" />
                    <h2 className="font-serif text-[24px] text-navy">
                      Congratulations! Your Passport Has Been Approved
                    </h2>
                  </div>
                  {application.approvedAt && (
                    <span className="font-mono text-[12px] text-verified">
                      Approved {formatDate(application.approvedAt)}
                    </span>
                  )}
                </div>

                {application.approvalNotes ? (
                  <p className="text-[14.5px] text-navy leading-relaxed whitespace-pre-line">
                    {application.approvalNotes}
                  </p>
                ) : (
                  <p className="text-[14.5px] text-navy leading-relaxed">
                    Your application has been formally approved by the Santorini
                    consular desk. Our team will post final dispatch or
                    collection details right here.
                  </p>
                )}

                {application.approvalDocumentUrl && (
                  <div className="pt-1">
                    <a
                      href={application.approvalDocumentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 bg-verified text-paper text-[14px] font-medium rounded-[4px] hover:opacity-95 transition-opacity"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Open Official Approval Document</span>
                    </a>
                  </div>
                )}
              </section>
            )}

            {/* DOCUMENTS (read-only & hidden if empty once approved/finalized) */}
            <ClientDocumentsSection
              applicationId={application.id}
              documents={application.documents}
              readOnly={isDocsLocked}
            />

            {/* SUBMITTED APPLICATION PARTICULARS */}
            <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
              <div className="px-6 py-4 bg-paper-deep border-b border-stone-line">
                <h2 className="font-serif text-[22px] text-navy">
                  Submitted Applicant Particulars
                </h2>
              </div>
              <dl className="divide-y divide-stone-subtle text-[14.5px]">
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Full Legal Name</dt>
                  <dd className="sm:col-span-2 font-medium text-navy">{application.fullName}</dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Nationality</dt>
                  <dd className="sm:col-span-2 text-navy">{application.nationality}</dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Email &amp; Phone</dt>
                  <dd className="sm:col-span-2 text-navy">
                    {application.email} · {application.phone}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Region &amp; Target Departure</dt>
                  <dd className="sm:col-span-2 text-navy">
                    {application.destinationCountry || "International"} ·{" "}
                    {formatDate(application.targetTravelDate)}
                  </dd>
                </div>
                {application.passportNumber && (
                  <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Existing Passport / ID</dt>
                    <dd className="sm:col-span-2 font-mono text-navy">
                      {application.passportNumber}
                    </dd>
                  </div>
                )}
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Handling Priority</dt>
                  <dd className="sm:col-span-2 font-mono text-[13px] text-navy">
                    {application.urgencyTier}
                  </dd>
                </div>
                {application.clientNotes && (
                  <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Applicant Notes</dt>
                    <dd className="sm:col-span-2 text-navy whitespace-pre-line">
                      {application.clientNotes}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          {/* RIGHT SIDEBAR: INVOICE & PAYMENT PANEL */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
              <div className="h-1.5 bg-brass" />
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-navy">
                  <Receipt className="w-5 h-5 text-brass" />
                  <h2 className="font-serif text-[23px]">Official Invoice</h2>
                </div>

                {hasInvoice ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-brass-soft border border-brass/50 rounded-[4px] space-y-1">
                      {application.invoiceReference && (
                        <p className="font-mono text-[12px] text-[#73571E]">
                          REF · {application.invoiceReference}
                        </p>
                      )}
                      {application.invoiceAmount && (
                        <p className="font-mono text-[26px] font-semibold text-navy tabular-nums">
                          {application.invoiceCurrency} {application.invoiceAmount}
                        </p>
                      )}
                      <p className="text-[12.5px] text-[#6D5118] pt-1">
                        Covers Interpol and passport clearance, plus direct delivery to you.
                      </p>
                    </div>

                    {application.paymentInstructions && (
                      <div className="space-y-1">
                        <p className="text-[12px] font-mono uppercase tracking-wider text-ink-muted">
                          Payment Instructions
                        </p>
                        <p className="text-[14px] text-navy leading-relaxed whitespace-pre-line">
                          {application.paymentInstructions}
                        </p>
                      </div>
                    )}

                    {application.invoiceUrl && (
                      <a
                        href={application.invoiceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-navy text-paper text-[14px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open Invoice / Payment Link</span>
                      </a>
                    )}

                    <a
                      href={buildMailtoUrl(
                        settings.supportEmail,
                        `Payment Confirmation: ${application.trackingCode}${application.invoiceReference ? ` (${application.invoiceReference})` : ""}`,
                        `Hello Santorini Desk,\n\nI am confirming payment for application ${application.trackingCode}.`
                      )}
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-brass text-navy text-[13.5px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors"
                    >
                      <Mail className="w-4 h-4 text-brass" />
                      <span>Contact Us About Payment</span>
                    </a>
                  </div>
                ) : (
                  <div className="space-y-3 text-[14px] text-ink-muted leading-relaxed">
                    <p>
                      Your invoice has not been issued yet. No payment is due
                      until a Santorini officer completes the review of your
                      submitted details and documents.
                    </p>
                    <p className="text-[13px] text-navy/80">
                      Once reviewed, your invoice amount and payment
                      instructions will appear directly inside this panel.
                    </p>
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
                      Includes both your passport &amp; flight together.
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
