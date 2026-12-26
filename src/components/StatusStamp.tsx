import React from "react";
import { StampTone } from "@/lib/format";

interface StatusStampProps {
  label: string;
  tone: StampTone;
  size?: "sm" | "md";
}

const TONE_CLASSES: Record<StampTone, string> = {
  navy: "bg-navy/[0.06] text-navy ring-1 ring-inset ring-navy/18",
  burgundy: "bg-burgundy-soft text-burgundy ring-1 ring-inset ring-burgundy/28",
  brass: "bg-brass-soft text-[#5E4514] ring-1 ring-inset ring-brass/38",
  verified: "bg-verified-soft text-[#154C3C] ring-1 ring-inset ring-verified/28",
  muted: "bg-paper-deep text-ink-muted ring-1 ring-inset ring-stone-line",
};

const DOT_CLASSES: Record<StampTone, string> = {
  navy: "bg-navy/70",
  burgundy: "bg-burgundy",
  brass: "bg-brass",
  verified: "bg-verified",
  muted: "bg-ink-muted/60",
};

export function StatusStamp({ label, tone, size = "sm" }: StatusStampProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono uppercase tracking-[0.06em] font-semibold rounded-[4px] whitespace-nowrap ${
        size === "md" ? "px-3 py-1 text-[11.5px]" : "px-2.5 py-0.5 text-[11px]"
      } ${TONE_CLASSES[tone]}`}
    >
      <span
        aria-hidden="true"
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${DOT_CLASSES[tone]}`}
      />
      <span>{label}</span>
    </span>
  );
}
