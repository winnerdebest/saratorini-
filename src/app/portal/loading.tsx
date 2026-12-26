import React from "react";

export default function PortalLoading() {
  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <div className="h-[68px] md:h-[74px] border-b border-stone-line bg-paper/95" />
      <main
        aria-busy="true"
        aria-label="Loading client portal"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-10 animate-panel-in"
      >
        {/* Credential folio skeleton */}
        <div className="bg-surface rounded-[10px] overflow-hidden folio-shadow">
          <div className="h-12 bg-navy/90" />
          <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 flex-1">
              <div className="w-28 h-32 sm:w-32 sm:h-38 rounded-[6px] skeleton-shimmer shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-9 w-56 rounded-[4px] skeleton-shimmer" />
                <div className="h-4 w-80 max-w-full rounded-[4px] skeleton-shimmer" />
                <div className="h-4 w-44 rounded-[4px] skeleton-shimmer" />
              </div>
            </div>
            <div className="flex flex-col gap-2.5 lg:w-[238px]">
              <div className="h-11 rounded-[6px] skeleton-shimmer" />
              <div className="h-11 rounded-[6px] skeleton-shimmer" />
            </div>
          </div>
          <div className="px-6 sm:px-8 py-4 bg-paper-deep/55 border-t border-stone-subtle grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="h-9 rounded-[4px] skeleton-shimmer" />
            <div className="h-9 rounded-[4px] skeleton-shimmer" />
            <div className="h-9 rounded-[4px] skeleton-shimmer" />
          </div>
        </div>

        {/* Package / combined invoice folio skeleton */}
        <div className="bg-surface rounded-[10px] overflow-hidden folio-shadow">
          <div className="h-24 bg-navy/90" />
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
              <div className="h-24 rounded-[6px] skeleton-shimmer" />
              <div className="h-20 rounded-[6px] skeleton-shimmer" />
            </div>
            <div className="lg:col-span-5 p-6 sm:p-8 bg-paper-deep/55 space-y-4">
              <div className="h-28 rounded-[6px] skeleton-shimmer" />
              <div className="h-12 rounded-[6px] skeleton-shimmer" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
