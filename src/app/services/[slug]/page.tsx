import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StatusStamp } from "@/components/StatusStamp";
import { ServiceChecklistPreview } from "@/components/ServiceChecklistPreview";
import { getCurrentUser } from "@/lib/auth";
import { getAgencySettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Clock, ShieldCheck, FileCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [user, settings, service] = await Promise.all([
    getCurrentUser(),
    getAgencySettings(),
    prisma.service
      .findUnique({
        where: { slug },
        include: { requirements: { orderBy: { sortOrder: "asc" } } },
      })
      .catch(() => null),
  ]);

  if (!service || !service.isActive) {
    notFound();
  }

  const applyPath = `/portal/apply?service=${service.slug}`;
  const startHref = user
    ? applyPath
    : `/register?next=${encodeURIComponent(applyPath)}`;

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-12">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to consular services</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusStamp label={service.category} tone="navy" />
                {service.showPassportVisual && (
                  <StatusStamp label="FLAGSHIP PASSPORT DESK" tone="brass" />
                )}
              </div>
              <h1 className="font-serif text-[38px] sm:text-[46px] leading-[1.1] text-navy">
                {service.name}
              </h1>
              <p className="text-[16px] leading-[1.7] text-ink-muted max-w-[66ch]">
                {service.description}
              </p>
            </div>

            {service.showPassportVisual && service.passportVisualPath && (
              <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 bg-paper-deep">
                  <img
                    src={service.passportVisualPath}
                    alt="Santorini Passport"
                    className="w-full h-full object-cover object-center aspect-[4/4.4]"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-center space-y-2.5">
                  <StatusStamp label="SANTORINI PASSPORT" tone="burgundy" />
                  <h2 className="font-serif text-[23px] text-navy">
                    Dedicated Consular Handling
                  </h2>
                  <p className="text-[14px] text-ink-muted leading-relaxed">
                    Once you sign in and submit your documentation, your private
                    dossier tracks every milestone—from officer document audit
                    and invoice issuance through official approval.
                  </p>
                </div>
              </div>
            )}

            <ServiceChecklistPreview requirements={service.requirements} />
          </div>

          {/* Sticky Right Summary Card */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
              <div className="h-1.5 bg-navy" />
              <div className="p-6 space-y-5">
                <h2 className="font-serif text-[23px] text-navy">
                  Filing Summary
                </h2>

                <dl className="space-y-3.5 text-[14px] border-y border-stone-subtle py-4">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-ink-muted inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-brass shrink-0" />
                      Turnaround
                    </dt>
                    <dd className="font-medium text-navy text-right tabular-nums">
                      {service.turnaroundLabel}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-ink-muted inline-flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 text-brass shrink-0" />
                      Fee Policy
                    </dt>
                    <dd className="font-medium text-navy text-right">
                      {service.startingFeeNote}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-ink-muted inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-verified shrink-0" />
                      Payment Timing
                    </dt>
                    <dd className="font-medium text-verified text-right">
                      Invoice after review
                    </dd>
                  </div>
                </dl>

                <p className="text-[13px] text-ink-muted leading-relaxed">
                  {settings.defaultInvoiceNote}
                </p>

                <div className="space-y-2.5 pt-1">
                  <Link
                    href={startHref}
                    className="block w-full text-center py-3 px-4 bg-navy text-paper text-[15px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                  >
                    {user ? "Begin This Application" : "Create Account & Apply"}
                  </Link>
                  {!user && (
                    <Link
                      href={`/login?next=${encodeURIComponent(applyPath)}`}
                      className="block w-full text-center py-2.5 px-4 border border-brass text-navy text-[14px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors"
                    >
                      Existing client? Sign in
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
      {!user && <SiteFooter />}
    </>
  );
}
