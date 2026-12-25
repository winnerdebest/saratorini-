import React from "react";
import { Spinner } from "@/components/Spinner";

export default function ApplicationDossierLoading() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="h-[68px] md:h-[74px] border-b border-stone-line bg-paper/95" />
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-10 space-y-7 animate-panel-in">
        <div className="inline-flex items-center gap-2.5 text-[14px] font-medium text-navy bg-surface border border-stone-line px-4 py-2 rounded-[4px]">
          <Spinner className="w-4 h-4 text-brass" />
          <span>Opening your application details...</span>
        </div>

        <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-1.5 bg-burgundy/40" />
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex justify-between">
              <div className="h-4 w-36 rounded-[4px] skeleton-shimmer" />
              <div className="h-6 w-24 rounded-[4px] skeleton-shimmer" />
            </div>
            <div className="flex flex-col sm:flex-row gap-5">
              <div className="w-28 h-28 rounded-[8px] skeleton-shimmer shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-8 w-64 max-w-full rounded-[4px] skeleton-shimmer" />
                <div className="h-4 w-48 rounded-[4px] skeleton-shimmer" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-64 bg-surface border border-stone-line rounded-[6px] skeleton-shimmer" />
          <div className="lg:col-span-4 h-64 bg-surface border border-stone-line rounded-[6px] skeleton-shimmer" />
        </div>
      </main>
    </div>
  );
}
