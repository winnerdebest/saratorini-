import React from "react";

export default function ApplicationDossierLoading() {
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <div className="h-[68px] md:h-[74px] border-b border-stone-line bg-paper/95" />
      <main
        aria-busy="true"
        aria-label="Loading application details"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-8 animate-panel-in"
      >
        <div className="flex justify-between">
          <div className="h-5 w-40 rounded-[4px] skeleton-shimmer" />
          <div className="h-10 w-32 rounded-[6px] skeleton-shimmer" />
        </div>

        <div className="bg-surface rounded-[10px] overflow-hidden folio-shadow">
          <div className="h-12 bg-navy/90" />
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row gap-5">
              <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-[6px] skeleton-shimmer shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-8 w-64 max-w-full rounded-[4px] skeleton-shimmer" />
                <div className="h-4 w-48 rounded-[4px] skeleton-shimmer" />
                <div className="h-4 w-56 rounded-[4px] skeleton-shimmer" />
              </div>
            </div>
            <div className="pt-5 border-t border-stone-subtle grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="h-9 rounded-[4px] skeleton-shimmer" />
              <div className="h-9 rounded-[4px] skeleton-shimmer" />
              <div className="h-9 rounded-[4px] skeleton-shimmer" />
              <div className="h-9 rounded-[4px] skeleton-shimmer" />
              <div className="h-9 rounded-[4px] skeleton-shimmer" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 h-64 bg-surface border border-stone-line rounded-[8px] skeleton-shimmer" />
          <div className="lg:col-span-4 h-64 bg-paper-deep/65 rounded-[10px] folio-shadow skeleton-shimmer" />
        </div>
      </main>
    </div>
  );
}
