import React from "react";
import Link from "next/link";
import { ShieldCheck, FileText, Settings, LayoutGrid } from "lucide-react";

export function AdminNav({
  active,
}: {
  active: "queue" | "services" | "settings";
}) {
  const linkClass = (isActive: boolean) =>
    `inline-flex items-center gap-2 px-3.5 py-2 text-[13.5px] font-medium rounded-[4px] border transition-colors ${
      isActive
        ? "bg-navy text-paper border-navy"
        : "bg-surface text-navy border-stone-line hover:border-brass"
    }`;

  return (
    <div className="bg-paper-deep border-b border-stone-line">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-burgundy">
          <ShieldCheck className="w-4 h-4" />
          <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.08em]">
            Santorini Officer Admin Desk
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-2">
          <Link href="/admin" className={linkClass(active === "queue")}>
            <LayoutGrid className="w-4 h-4" />
            <span>Review Queue</span>
          </Link>
          <Link href="/admin/services" className={linkClass(active === "services")}>
            <FileText className="w-4 h-4" />
            <span>Services &amp; Passports</span>
          </Link>
          <Link href="/admin/settings" className={linkClass(active === "settings")}>
            <Settings className="w-4 h-4" />
            <span>Agency Settings</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
