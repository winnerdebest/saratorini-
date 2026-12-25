import React from "react";
import { Spinner } from "@/components/Spinner";

export default function PortalLoading() {
  return (
    <div className="min-h-screen bg-paper">
      <div className="h-[68px] md:h-[74px] border-b border-stone-line bg-paper/95" />
      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8 animate-panel-in">
        <div className="inline-flex items-center gap-2.5 text-[14px] font-medium text-navy bg-surface border border-stone-line px-4 py-2 rounded-[4px]">
          <Spinner className="w-4 h-4 text-brass" />
          <span>Loading your client portal &amp; approvals...</span>
        </div>

        {/* Profile skeleton */}
        <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-2 bg-navy/30" />
          <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-6">
            <div className="w-32 h-32 sm:w-36 sm:h-40 rounded-[8px] skeleton-shimmer shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="h-8 w-56 rounded-[4px] skeleton-shimmer" />
              <div className="h-4 w-72 max-w-full rounded-[4px] skeleton-shimmer" />
              <div className="h-4 w-44 rounded-[4px] skeleton-shimmer" />
            </div>
          </div>
        </div>

        {/* Package / combined invoice skeleton */}
        <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-16 bg-navy/90" />
          <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-3">
              <div className="h-20 rounded-[4px] skeleton-shimmer" />
              <div className="h-16 rounded-[4px] skeleton-shimmer" />
            </div>
            <div className="lg:col-span-5 space-y-3">
              <div className="h-24 rounded-[4px] skeleton-shimmer" />
              <div className="h-12 rounded-[4px] skeleton-shimmer" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
