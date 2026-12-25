import React from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { AdminNav } from "@/components/AdminNav";
import { AdminSettingsForm } from "@/components/AdminSettingsForm";
import { requireAdmin } from "@/lib/auth";
import { getAgencySettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [admin, settings] = await Promise.all([
    requireAdmin(),
    getAgencySettings(),
  ]);

  return (
    <>
      <SiteHeader user={admin} />
      <AdminNav active="settings" />
      <main className="flex-1 max-w-3xl w-full mx-auto px-5 sm:px-8 py-10">
        <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-1.5 bg-navy" />
          <div className="p-7 sm:p-9 space-y-6">
            <div className="space-y-1">
              <h1 className="font-serif text-[32px] text-navy">
                Agency Contact &amp; Desk Settings
              </h1>
              <p className="text-[14.5px] text-ink-muted">
                Update your Contact Us email address, support phone, desk hours,
                and invoicing notice across the entire portal instantly.
              </p>
            </div>

            <AdminSettingsForm
              settings={{
                agencyName: settings.agencyName,
                tagline: settings.tagline,
                whatsappNumber: settings.whatsappNumber,
                supportEmail: settings.supportEmail,
                supportPhone: settings.supportPhone,
                officeHours: settings.officeHours,
                defaultInvoiceNote: settings.defaultInvoiceNote,
              }}
            />
          </div>
        </div>
      </main>
    </>
  );
}
