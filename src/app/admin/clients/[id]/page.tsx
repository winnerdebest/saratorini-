import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminNav } from "@/components/AdminNav";
import { UserAvatar } from "@/components/UserAvatar";
import { AdminClientPackageForm } from "@/components/AdminClientPackageForm";
import { AdminClientAvatarControl } from "@/components/AdminClientAvatarControl";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildMailtoUrl } from "@/lib/format";
import { ArrowLeft, Mail } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminClientPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireAdmin();
  const { id } = await params;

  const client = await prisma.user.findUnique({
    where: { id },
    include: {
      applications: {
        include: {
          service: true,
          _count: { select: { documents: true } },
        },
        orderBy: { createdAt: "desc" },
      },
      flightBookings: {
        orderBy: { createdAt: "desc" },
      },
      billingPackage: true,
    },
  });

  if (!client) {
    notFound();
  }

  const emailUrl = buildMailtoUrl(
    client.email,
    `Santorini Travel Package Update${
      client.billingPackage?.packageCode
        ? ` (${client.billingPackage.packageCode})`
        : ""
    }`,
    `Hello ${client.fullName},\n\nYour Santorini Passport & Flight package has been reviewed. Please log in to your portal to view your combined invoice and approval details.`
  );

  return (
    <>
      <SiteHeader user={admin} />
      <AdminNav active="queue" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 pb-16 space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Review Queue</span>
          </Link>

          <a
            href={emailUrl}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-[13.5px] font-medium border border-brass bg-brass-soft text-[#6D5118] rounded-[4px] hover:bg-brass hover:text-paper transition-colors"
          >
            <Mail className="w-4 h-4" />
            <span>Email Client</span>
          </a>
        </div>

        {/* Client Header */}
        <section className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-1.5 bg-navy" />
          <div className="p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center gap-5">
            <UserAvatar
              userId={client.id}
              fullName={client.fullName}
              hasAvatar={Boolean(client.avatarStorageKey)}
              cacheKey={client.updatedAt}
              size="portrait"
              variant="portrait"
            />
            <div className="space-y-1">
              {client.billingPackage?.packageCode && (
                <p className="font-mono text-[12px] font-semibold text-burgundy">
                  PACKAGE · {client.billingPackage.packageCode}
                </p>
              )}
              <h1 className="font-serif text-[30px] text-navy leading-tight">
                {client.fullName}
              </h1>
              <p className="text-[14px] text-ink-muted">
                {client.email}
                {client.phone ? ` · ${client.phone}` : ""}
                {client.nationality ? ` · ${client.nationality}` : ""}
              </p>
              <AdminClientAvatarControl
                clientId={client.id}
                hasAvatar={Boolean(client.avatarStorageKey)}
              />
            </div>
          </div>
        </section>

        <AdminClientPackageForm
          clientId={client.id}
          applications={client.applications.map((a) => ({
            id: a.id,
            trackingCode: a.trackingCode,
            serviceName: a.service.name,
            status: a.status,
            invoiceAmount: a.invoiceAmount,
            approvalNotes: a.approvalNotes,
            documentsCount: a._count.documents,
          }))}
          flights={client.flightBookings.map((f) => ({
            id: f.id,
            trackingCode: f.trackingCode,
            origin: f.origin,
            destination: f.destination,
            status: f.status,
            invoiceAmount: f.invoiceAmount,
            proposedItinerary: f.proposedItinerary,
            approvalNotes: f.approvalNotes,
          }))}
          pkg={{
            packageCode: client.billingPackage?.packageCode || null,
            currency: client.billingPackage?.currency || "USD",
            bundleOverrideAmount:
              client.billingPackage?.bundleOverrideAmount || null,
            paymentInstructions:
              client.billingPackage?.paymentInstructions || null,
            invoiceUrl: client.billingPackage?.invoiceUrl || null,
            approvalSummary: client.billingPackage?.approvalSummary || null,
            isPaid: client.billingPackage?.isPaid || false,
          }}
        />
      </main>
    </>
  );
}
