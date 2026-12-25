"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

interface EditableService {
  id: string;
  slug: string;
  name: string;
  category: string;
  summary: string;
  turnaroundLabel: string;
  startingFeeNote: string;
  isActive: boolean;
  isFeatured: boolean;
  showPassportVisual: boolean;
}

export function AdminServiceRow({ service }: { service: EditableService }) {
  const router = useRouter();
  const [name, setName] = useState(service.name);
  const [turnaroundLabel, setTurnaroundLabel] = useState(service.turnaroundLabel);
  const [startingFeeNote, setStartingFeeNote] = useState(service.startingFeeNote);
  const [summary, setSummary] = useState(service.summary);
  const [isActive, setIsActive] = useState(service.isActive);
  const [showPassportVisual, setShowPassportVisual] = useState(
    service.showPassportVisual
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/admin/services/${service.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          turnaroundLabel,
          startingFeeNote,
          summary,
          isActive,
          showPassportVisual,
        }),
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
    <form
      onSubmit={save}
      className="p-6 bg-surface border border-stone-line rounded-[6px] space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-stone-subtle">
        <span className="font-mono text-[12px] text-burgundy font-semibold">
          /{service.slug} · {service.category}
        </span>
        <div className="flex flex-wrap items-center gap-4 text-[13.5px]">
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-navy w-4 h-4"
            />
            <span>Active on portal</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer text-navy">
            <input
              type="checkbox"
              checked={showPassportVisual}
              onChange={(e) => setShowPassportVisual(e.target.checked)}
              className="accent-navy w-4 h-4"
            />
            <span>Show Santorini Passport image</span>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[12px] text-ink-muted mb-1">Service Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] text-navy"
          />
        </div>
        <div>
          <label className="block text-[12px] text-ink-muted mb-1">Turnaround Label</label>
          <input
            type="text"
            value={turnaroundLabel}
            onChange={(e) => setTurnaroundLabel(e.target.value)}
            className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] text-navy"
          />
        </div>
        <div>
          <label className="block text-[12px] text-ink-muted mb-1">Fee Policy Note</label>
          <input
            type="text"
            value={startingFeeNote}
            onChange={(e) => setStartingFeeNote(e.target.value)}
            className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] text-navy"
          />
        </div>
      </div>

      <div>
        <label className="block text-[12px] text-ink-muted mb-1">Summary</label>
        <textarea
          rows={2}
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="w-full px-3 py-2 bg-paper border border-stone-line rounded-[4px] text-[14px] text-navy"
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        {saved ? (
          <span className="inline-flex items-center gap-1.5 text-[13.5px] text-verified">
            <CheckCircle2 className="w-4 h-4" /> Saved
          </span>
        ) : (
          <span />
        )}
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-navy text-paper text-[13.5px] font-medium rounded-[4px] hover:bg-navy-hover cursor-pointer disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Service"}
        </button>
      </div>
    </form>
  );
}
