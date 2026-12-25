import React from "react";
import { Spinner } from "@/components/Spinner";

export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="h-[68px] md:h-[74px] border-b border-stone-line bg-paper/95" />
      <div className="h-14 border-b border-stone-line bg-paper-deep" />
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-8 animate-panel-in">
        <div className="inline-flex items-center gap-2.5 text-[14px] font-medium text-navy bg-surface border border-stone-line px-4 py-2 rounded-[4px]">
          <Spinner className="w-4 h-4 text-brass" />
          <span>Loading officer review queue...</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-24 bg-surface border border-stone-line rounded-[6px] skeleton-shimmer"
            />
          ))}
        </div>

        <div className="h-80 bg-surface border border-stone-line rounded-[6px] skeleton-shimmer" />
      </main>
    </div>
  );
}
