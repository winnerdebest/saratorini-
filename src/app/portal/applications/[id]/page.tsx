import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { StatusStamp } from "@/components/StatusStamp";
import { UserAvatar } from "@/components/UserAvatar";
import { ClientDocumentsSection } from "@/components/DocumentReuploadCard";
import {
  APPLICATION_MILESTONES,
  DossierProgressRail,
} from "@/components/DossierProgressRail";
import { PortalDeskFooter } from "@/components/PortalDeskFooter";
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
  ExternalLink,
  FileCheck2,
  Mail,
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
                Dossier lodged successfully.
              </strong>{" "}
              Reference{" "}
              <span className="font-mono font-semibold">
                {application.trackingCode}
              </span>{" "}
              has been queued for consular review. Log back in anytime to view
              your officer review, official invoice, and approval confirmation.
            </div>
          </div>
        )}

        {/* OFFICIAL DOSSIER HEADER FOLIO */}
        <section className="bg-surface rounded-[10px] overflow-hidden folio-shadow">
          <div className="px-4 sm:px-8 py-3 sm:py-3.5 bg-navy text-paper security-watermark-dark border-b border-brass/40 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-[12.5px] font-medium tracking-[0.03em] text-paper/90">
              <ShieldCheck className="w-4 h-4 text-brass-light shrink-0" />
              <span>Consular Dossier</span>
            </div>
            <span className="font-mono text-[12.5px] font-semibold tracking-[0.06em] text-brass-light">
              FILE {application.trackingCode}
            </span>
          </div>

          <div className="p-4 sm:p-8 space-y-5 sm:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5">
              <div className="flex flex-row items-center gap-4 sm:gap-5 min-w-0">
                <UserAvatar
                  userId={application.user.id}
                  fullName={application.fullName}
                  hasAvatar={Boolean(application.user.avatarStorageKey)}
                  cacheKey={application.user.updatedAt}
                  size="portrait"
                  variant="portrait"
                />
                <div className="space-y-1 sm:space-y-1.5 min-w-0">
                  <h1 className="font-serif text-[24px] sm:text-[34px] tracking-[-0.02em] text-navy leading-[1.12]">
                    {application.service.name}
                  </h1>
                  <p className="text-[14.5px] sm:text-[15px] text-navy font-medium">
                    {application.fullName}
                  </p>
                  <p className="text-[13px] sm:text-[13.5px] text-ink-muted tabular-nums">
                    Submitted {formatDate(application.createdAt)} · Updated{" "}
                    {formatDate(application.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="self-start sm:self-center shrink-0">
                <StatusStamp label={meta.stamp} tone={meta.tone} size="md" />
              </div>
            </div>

            {application.status !== "CANCELLED" && (
              <div className="pt-5 border-t border-stone-subtle">
                <DossierProgressRail
                  milestones={APPLICATION_MILESTONES}
                  currentStep={meta.step}
                  variant="detailed"
                />
              </div>
            )}

            {application.publicStatusNote && (
              <div className="p-4 sm:p-5 bg-paper rounded-[6px] ring-1 ring-inset ring-stone-line/80 text-[14.5px] text-navy leading-relaxed space-y-1">
                <p className="text-[12px] font-semibold text-ink-muted">
                  Consular Officer Update
                </p>
                <p className="max-w-[72ch]">{application.publicStatusNote}</p>
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT MAIN COLUMN */}
          <div className="lg:col-span-8 space-y-8">
            {/* CONDITIONAL SANTORINI PASSPORT VISUAL */}
            {application.service.showPassportVisual &&
              application.service.passportVisualPath && (
                <section className="bg-surface border border-stone-line rounded-[8px] overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                  <div className="sm:col-span-5 bg-paper-deep">
                    <img
                      src={application.service.passportVisualPath}
                      alt="Santorini Passport"
                      className="w-full h-full object-cover object-center aspect-[4/4.4]"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-center space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusStamp label="Santorini Passport" tone="navy" />
                      {isApproved && (
                        <StatusStamp label="Issuance Approved" tone="verified" />
                      )}
                    </div>
                    <h2 className="font-serif text-[24px] tracking-[-0.015em] text-navy leading-snug">
                      {isApproved
                        ? "Your Santorini Passport Dossier Is Approved"
                        : "Santorini Passport Issuance File"}
                    </h2>
                    <p className="text-[14px] text-ink-muted leading-[1.65]">
                      Holder:{" "}
                      <strong className="font-medium text-navy">
                        {application.fullName}
                      </strong>{" "}
                      ({application.nationality}). This passport can be used to
                      travel to any country.{" "}
                      {isApproved
                        ? "See your approval & next-step instructions below for booklet dispatch or private desk collection."
                        : "Your consular desk officer is reviewing your submitted records and portrait ahead of formal approval."}
                    </p>
                  </div>
                </section>
              )}

            {/* APPROVAL & NEXT STEPS PANEL */}
            {showApprovalPanel && (
              <section className="bg-verified-soft/80 ring-1 ring-inset ring-verified/25 rounded-[8px] p-6 sm:p-7 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-[#154C3C]">
                    <FileCheck2 className="w-5 h-5 shrink-0" />
                    <h2 className="font-serif text-[24px] tracking-[-0.015em] text-navy">
                      Congratulations! Your Passport Has Been Approved
                    </h2>
                  </div>
                  {application.approvedAt && (
                    <span className="font-mono text-[12px] text-[#154C3C] tabular-nums">
                      Approved {formatDate(application.approvedAt)}
                    </span>
                  )}
                </div>

                {application.approvalNotes ? (
                  <p className="text-[14.5px] text-navy leading-[1.65] whitespace-pre-line max-w-[68ch]">
                    {application.approvalNotes}
                  </p>
                ) : (
                  <p className="text-[14.5px] text-navy leading-[1.65] max-w-[68ch]">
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
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 bg-verified text-paper text-[14px] font-medium rounded-[6px] hover:opacity-95 transition-opacity"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" />
                      <span>Open Official Approval Document</span>
                    </a>
                  </div>
                )}
              </section>
            )}

            {/* DOCUMENTS */}
            <ClientDocumentsSection
              applicationId={application.id}
              documents={application.documents}
              readOnly={isDocsLocked}
            />

            {/* SUBMITTED APPLICATION PARTICULARS */}
            <section className="bg-surface border border-stone-line rounded-[8px] overflow-hidden">
              <div className="px-6 py-4 bg-paper-deep/65 border-b border-stone-line">
                <h2 className="font-serif text-[22px] tracking-[-0.015em] text-navy">
                  Submitted Applicant Particulars
                </h2>
              </div>
              <dl className="divide-y divide-stone-subtle text-[14.5px]">
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Full Legal Name</dt>
                  <dd className="sm:col-span-2 font-medium text-navy">
                    {application.fullName}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">Nationality</dt>
                  <dd className="sm:col-span-2 text-navy">
                    {application.nationality}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">
                    {application.phone ? "Email & Phone" : "Email"}
                  </dt>
                  <dd className="sm:col-span-2 text-navy tabular-nums">
                    {application.email}
                    {application.phone ? ` · ${application.phone}` : ""}
                  </dd>
                </div>
                <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <dt className="text-ink-muted">
                    Region &amp; Target Departure
                  </dt>
                  <dd className="sm:col-span-2 text-navy tabular-nums">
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
                  <dd className="sm:col-span-2 text-navy font-medium">
                    {formatEnumLabel(application.urgencyTier)}
                  </dd>
                </div>
                {application.clientNotes && (
                  <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Applicant Notes</dt>
                    <dd className="sm:col-span-2 text-navy whitespace-pre-line leading-relaxed">
                      {application.clientNotes}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          {/* RIGHT SIDEBAR: OFFICIAL INVOICE LEDGER */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-paper-deep/65 rounded-[10px] overflow-hidden folio-shadow">
              <div className="px-6 py-4 bg-navy text-paper security-watermark-dark border-b border-brass/40 flex items-center gap-2.5">
                <Receipt className="w-4.5 h-4.5 text-brass-light shrink-0" />
                <h2 className="font-serif text-[21px] tracking-[-0.015em] leading-none">
                  Official Invoice
                </h2>
              </div>

              <div className="p-6 space-y-5">
                {hasInvoice ? (
                  <div className="space-y-4">
                    <div className="pt-1 border-t-2 border-brass/75 space-y-1.5">
                      {application.invoiceReference && (
                        <p className="font-mono text-[12px] text-[#5E4514]">
                          Ref {application.invoiceReference}
                        </p>
                      )}
                      {application.invoiceAmount && (
                        <p className="font-mono text-[28px] font-semibold tracking-[-0.02em] text-navy tabular-nums leading-tight">
                          {application.invoiceCurrency}{" "}
                          {application.invoiceAmount}
                        </p>
                      )}
                      <p className="text-[13px] text-ink-muted leading-snug pt-0.5">
                        Covers Interpol and passport clearance, plus direct
                        delivery to you.
                      </p>
                    </div>

                    {application.paymentInstructions && (
                      <div className="pt-4 border-t border-stone-line/85 space-y-1.5">
                        <p className="text-[12.5px] font-semibold text-navy">
                          Payment instructions
                        </p>
                        <p className="text-[13.5px] text-navy/90 leading-[1.6] whitespace-pre-line">
                          {application.paymentInstructions}
                        </p>
                      </div>
                    )}

                    <div className="space-y-2.5 pt-1">
                      {application.invoiceUrl && (
                        <a
                          href={application.invoiceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[44px] flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-navy text-paper text-[14px] font-medium rounded-[6px] hover:bg-navy-hover active:scale-[0.98] transition-[transform,background-color] duration-150"
                        >
                          <ExternalLink className="w-4 h-4 shrink-0" />
                          <span>Open Invoice / Payment Link</span>
                        </a>
                      )}

                      <a
                        href={buildMailtoUrl(
                          settings.supportEmail,
                          `Payment Confirmation: ${application.trackingCode}${
                            application.invoiceReference
                              ? ` (${application.invoiceReference})`
                              : ""
                          }`,
                          `Hello Santorini Desk,\n\nI am confirming payment for application ${application.trackingCode}.`
                        )}
                        className="min-h-[44px] flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-stone-line bg-surface text-navy text-[13.5px] font-medium rounded-[6px] hover:border-brass hover:bg-brass-soft/50 active:scale-[0.98] transition-[transform,background-color,border-color] duration-150"
                      >
                        <Mail className="w-4 h-4 text-brass shrink-0" />
                        <span>Contact Us About Payment</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3 text-[14px] text-ink-muted leading-[1.6]">
                    <p>
                      Your invoice has not been issued yet. No payment is due
                      until a Santorini officer completes the review of your
                      submitted details and documents.
                    </p>
                    <p className="text-[13.5px] text-navy/85">
                      Once reviewed, your invoice amount and payment
                      instructions will appear directly inside this panel.
                    </p>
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
                      Includes both your passport &amp; flight together.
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
        subject={`Application Inquiry: ${application.trackingCode}`}
      />
    </>
  );
}
