import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminNav } from "@/components/AdminNav";
import { AdminServiceRow } from "@/components/AdminServicesEditor";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const admin = await requireAdmin();
  const services = await prisma.service.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  return (
    <>
      <SiteHeader user={admin} />
      <AdminNav active="services" />
      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 py-10 space-y-6">
        <div className="space-y-1">
          <h1 className="font-serif text-[32px] text-navy">
            Consular Services &amp; Passport Visuals
          </h1>
          <p className="text-[14.5px] text-ink-muted">
            Edit service titles, turnarounds, fee guidance, active visibility,
            and control which service displays the bespoke Santorini Passport
            artwork.
          </p>
        </div>

        <div className="space-y-5">
          {services.map((s) => (
            <AdminServiceRow
              key={s.id}
              service={{
                id: s.id,
                slug: s.slug,
                name: s.name,
                category: s.category,
                summary: s.summary,
                turnaroundLabel: s.turnaroundLabel,
                startingFeeNote: s.startingFeeNote,
                isActive: s.isActive,
                isFeatured: s.isFeatured,
                showPassportVisual: s.showPassportVisual,
              }}
            />
          ))}
        </div>
      </main>
    </>
  );
}
