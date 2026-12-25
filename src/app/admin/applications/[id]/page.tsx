import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminNav } from "@/components/AdminNav";
import { UserAvatar } from "@/components/UserAvatar";
import { StatusStamp } from "@/components/StatusStamp";
import {
  AdminApplicationReviewForm,
  AdminDocumentReviewer,
} from "@/components/AdminApplicationControls";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  APPLICATION_STATUS_META,
  buildMailtoUrl,
  formatDate,
} from "@/lib/format";
import { ArrowLeft, Mail, ExternalLink } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  const application = await prisma.application.findUnique({
    where: { id },
    include: {
      service: true,
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
          avatarStorageKey: true,
          updatedAt: true,
        },
      },
      documents: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!application) {
    notFound();
  }

  const meta = APPLICATION_STATUS_META[application.status];
  const emailApplicantUrl = buildMailtoUrl(
    application.email,
    `Santorini Application Update: ${application.trackingCode} (${application.service.name})`,
    `Hello ${application.fullName},\n\nThis is an update from Santorini Passport & Travel Agency regarding your application ${application.trackingCode}.${
      application.invoiceAmount
        ? `\n\nYour official invoice (${application.invoiceCurrency} ${application.invoiceAmount}) is now available inside your portal.`
        : ""
    }`
  );

  return (
    <>
      <SiteHeader user={admin} />
      <AdminNav active="queue" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Review Queue</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/admin/clients/${application.user.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium bg-navy text-paper rounded-[4px] hover:bg-navy-hover transition-colors"
            >
              <span>Combined Package Desk</span>
            </Link>
            <Link
              href={`/portal/applications/${application.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium border border-stone-line bg-surface text-navy rounded-[4px] hover:border-navy"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Client View</span>
            </Link>
            <a
              href={emailApplicantUrl}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[13.5px] font-medium border border-brass bg-brass-soft text-[#73571E] rounded-[4px] hover:bg-brass hover:text-paper transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Email Applicant</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: APPLICANT DOSSIER + DOCUMENTS */}
          <div className="lg:col-span-7 space-y-7">
            <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
              <div className="h-1.5 bg-burgundy" />
              <div className="p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-subtle">
                  <span className="font-mono text-[13px] font-semibold text-burgundy">
                    {application.trackingCode}
                  </span>
                  <StatusStamp label={meta.stamp} tone={meta.tone} />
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
                  <div className="space-y-1 min-w-0">
                    <h1 className="font-serif text-[28px] text-navy leading-tight">
                      {application.fullName}
                    </h1>
                    <p className="text-[14px] text-ink-muted">
                      {application.service.name} · {application.urgencyTier} priority
                    </p>
                  </div>
                </div>

                {application.service.showPassportVisual &&
                  application.service.passportVisualPath && (
                    <div className="flex items-center gap-4 p-3.5 bg-paper border border-stone-line rounded-[4px]">
                      <img
                        src={application.service.passportVisualPath}
                        alt="Santorini Passport"
                        className="w-20 h-14 object-cover rounded-[3px] border border-stone-line shrink-0"
                      />
                      <p className="text-[13.5px] text-navy">
                        <strong>Santorini Passport File:</strong> The bespoke
                        Santorini Passport visual is displayed automatically on
                        this client&apos;s dossier.
                      </p>
                    </div>
                  )}

                <dl className="divide-y divide-stone-subtle text-[14px] border-t border-stone-subtle">
                  <div className="py-3 grid grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Email</dt>
                    <dd className="col-span-2 text-navy">{application.email}</dd>
                  </div>
                  <div className="py-3 grid grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Phone</dt>
                    <dd className="col-span-2 text-navy">
                      {application.phone}
                    </dd>
                  </div>
                  <div className="py-3 grid grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Nationality</dt>
                    <dd className="col-span-2 text-navy">{application.nationality}</dd>
                  </div>
                  <div className="py-3 grid grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Region &amp; Departure</dt>
                    <dd className="col-span-2 text-navy">
                      {application.destinationCountry || "International"} ·{" "}
                      {formatDate(application.targetTravelDate)}
                    </dd>
                  </div>
                  {application.passportNumber && (
                    <div className="py-3 grid grid-cols-3 gap-2">
                      <dt className="text-ink-muted">Existing Passport / ID</dt>
                      <dd className="col-span-2 font-mono text-navy">
                        {application.passportNumber}
                      </dd>
                    </div>
                  )}
                  <div className="py-3 grid grid-cols-3 gap-2">
                    <dt className="text-ink-muted">Submitted</dt>
                    <dd className="col-span-2 text-navy tabular-nums">
                      {formatDate(application.createdAt)}
                    </dd>
                  </div>
                  {application.clientNotes && (
                    <div className="py-3 grid grid-cols-3 gap-2">
                      <dt className="text-ink-muted">Client Notes</dt>
                      <dd className="col-span-2 text-navy whitespace-pre-line">
                        {application.clientNotes}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </section>

            <AdminDocumentReviewer documents={application.documents} />
          </div>

          {/* RIGHT: DECISION, INVOICE & APPROVAL FORM */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <AdminApplicationReviewForm
              application={{
                id: application.id,
                trackingCode: application.trackingCode,
                status: application.status,
                publicStatusNote: application.publicStatusNote,
                invoiceReference: application.invoiceReference,
                invoiceAmount: application.invoiceAmount,
                invoiceCurrency: application.invoiceCurrency,
                invoiceUrl: application.invoiceUrl,
                paymentInstructions: application.paymentInstructions,
                approvalNotes: application.approvalNotes,
                approvalDocumentUrl: application.approvalDocumentUrl,
                internalNotes: application.internalNotes,
              }}
            />
          </div>
        </div>
      </main>
    </>
  );
}
