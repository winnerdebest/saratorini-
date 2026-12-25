import React from "react";
import { StampTone } from "@/lib/format";

interface StatusStampProps {
  label: string;
  tone: StampTone;
  size?: "sm" | "md";
}

const TONE_CLASSES: Record<StampTone, string> = {
  navy: "border-navy/40 bg-navy/[0.04] text-navy",
  burgundy: "border-burgundy/60 bg-burgundy-soft text-burgundy",
  brass: "border-brass/70 bg-brass-soft text-[#6D5118]",
  verified: "border-verified/65 bg-verified-soft text-verified",
  muted: "border-stone-line bg-paper-deep text-ink-muted",
};

export function StatusStamp({ label, tone, size = "sm" }: StatusStampProps) {
  return (
    <span
      className={`inline-flex items-center font-mono uppercase tracking-[0.07em] font-semibold border rounded-[3px] whitespace-nowrap ${
        size === "md" ? "px-3 py-1 text-[12px]" : "px-2.5 py-0.5 text-[11.5px]"
      } ${TONE_CLASSES[tone]}`}
    >
      {label}
    </span>
  );
}
