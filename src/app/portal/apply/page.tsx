import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { ApplicationWizard } from "@/components/ApplicationWizard";
import { StatusStamp } from "@/components/StatusStamp";
import { requireUser } from "@/lib/auth";
import { getActiveClientSlots } from "@/lib/limits";
import { APPLICATION_STATUS_META } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { ArrowLeft, Lock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PortalApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; destination?: string; urgency?: string }>;
}) {
  const { service, destination, urgency } = await searchParams;
  const user = await requireUser(
    service ? `/portal/apply?service=${encodeURIComponent(service)}` : "/portal/apply"
  );

  const [{ activeApplication, activeFlight }, services] = await Promise.all([
    getActiveClientSlots(user.id),
    prisma.service.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        requirements: {
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
  ]);

  if (activeApplication) {
    const meta = APPLICATION_STATUS_META[activeApplication.status];
    return (
      <>
        <SiteHeader user={user} />
        <main className="flex-1 max-w-2xl w-full mx-auto px-5 sm:px-8 py-12">
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Client Portal</span>
          </Link>

          <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
            <div className="h-1.5 bg-navy" />
            <div className="p-7 sm:p-9 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[12.5px] font-semibold text-burgundy">
                  <Lock className="w-4 h-4" />
                  {activeApplication.trackingCode}
                </span>
                <StatusStamp label={meta.stamp} tone={meta.tone} />
              </div>

              <h1 className="font-serif text-[30px] text-navy leading-tight">
                You already have an active passport or visa application
              </h1>

              <p className="text-[15px] text-ink-muted leading-relaxed">
                Your current <strong className="text-navy">{activeApplication.service.name}</strong>{" "}
                file is still open. Only one passport or visa application can be
                active at a time until our admin desk clears and completes your
                current file.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/portal/applications/${activeApplication.id}`}
                  className="px-5 py-3 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                >
                  Open Active Application
                </Link>
                <Link
                  href="/portal"
                  className="px-5 py-3 border border-brass text-navy text-[14.5px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors"
                >
                  Return to Portal
                </Link>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1 max-w-4xl w-full mx-auto px-5 sm:px-8 py-12">
        <Link
          href="/portal"
          className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Client Portal</span>
        </Link>

        <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-1.5 bg-burgundy" />
          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-serif text-[34px] text-navy leading-tight">
                Start a Passport or Visa Application
              </h1>
              <p className="text-[15px] text-ink-muted max-w-[62ch]">
                Fill out the 4 quick steps below. Our team reviews your documents
                first and sends your invoice only when your application is ready.
              </p>
            </div>

            <ApplicationWizard
              services={services}
              initialServiceSlug={service}
              initialDestination={destination}
              initialUrgency={urgency}
              canAddFlight={!activeFlight}
              user={{
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                whatsapp: user.whatsapp,
                nationality: user.nationality,
              }}
            />
          </div>
        </div>
      </main>
    </>
  );
}
