import React from "react";
import { BrandMark } from "@/components/BrandMark";
import { Spinner } from "@/components/Spinner";

export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center px-5 py-16">
      <div className="flex flex-col items-center gap-5 animate-panel-in">
        <BrandMark compact />
        <div className="inline-flex items-center gap-2.5 text-[14.5px] font-medium text-navy">
          <Spinner className="w-4 h-4 text-brass" />
          <span>Loading Santorini...</span>
        </div>
      </div>
    </div>
  );
}
