"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

interface SettingsData {
  agencyName: string;
  tagline: string;
  whatsappNumber: string;
  supportEmail: string;
  supportPhone: string;
  officeHours: string;
  defaultInvoiceNote: string;
}

export function AdminSettingsForm({ settings }: { settings: SettingsData }) {
  const router = useRouter();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {saved && (
        <div className="flex items-center gap-2 p-3.5 rounded-[4px] border border-verified/40 bg-verified-soft text-verified text-[14px]">
          <CheckCircle2 className="w-4 h-4" />
          <span>Agency contact details and invoicing policy updated.</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-[13px] font-medium text-navy mb-1">Agency Name</label>
          <input
            type="text"
            value={form.agencyName}
            onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[13px] font-medium text-navy mb-1">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[14.5px] text-navy"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-navy mb-1">
            Contact Us Email Address
          </label>
          <input
            type="email"
            value={form.supportEmail}
            onChange={(e) => setForm({ ...form, supportEmail: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[14.5px] text-navy"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-navy mb-1">Support Phone</label>
          <input
            type="text"
            value={form.supportPhone}
            onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[14.5px] text-navy"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[13px] font-medium text-navy mb-1">Desk Hours</label>
          <input
            type="text"
            value={form.officeHours}
            onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[14.5px] text-navy"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[13px] font-medium text-navy mb-1">
            Default Invoicing Policy Notice
          </label>
          <textarea
            rows={3}
            value={form.defaultInvoiceNote}
            onChange={(e) => setForm({ ...form, defaultInvoiceNote: e.target.value })}
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[14.5px] text-navy"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-3 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover cursor-pointer disabled:opacity-60"
      >
        {saving ? "Saving settings..." : "Save Agency Settings"}
      </button>
    </form>
  );
}
