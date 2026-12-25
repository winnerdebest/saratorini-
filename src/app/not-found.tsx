import React from "react";
import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-paper flex flex-col items-center justify-center px-5 py-16">
      <div className="max-w-md w-full bg-surface border border-stone-line rounded-[6px] overflow-hidden text-center">
        <div className="h-1.5 bg-burgundy" />
        <div className="p-8 sm:p-10 space-y-5">
          <div className="flex justify-center">
            <BrandMark compact />
          </div>
          <p className="font-mono text-[12px] text-burgundy tracking-[0.1em] uppercase">
            FILE NOT FOUND · 404
          </p>
          <h1 className="font-serif text-[30px] text-navy leading-tight">
            This dossier or page could not be located.
          </h1>
          <p className="text-[14.5px] text-ink-muted leading-relaxed">
            The link may have expired or requires signing into the account that
            owns the file.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="px-5 py-2.5 bg-navy text-paper text-[14px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
            >
              Return Home
            </Link>
            <Link
              href="/portal"
              className="px-5 py-2.5 border border-brass text-navy text-[14px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors"
            >
              Client Portal
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
