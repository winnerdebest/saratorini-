import React from "react";
import { Check } from "lucide-react";

export interface ProgressMilestone {
  step: number;
  label: string;
}

export const APPLICATION_MILESTONES: ProgressMilestone[] = [
  { step: 1, label: "Submitted" },
  { step: 2, label: "Officer Review" },
  { step: 3, label: "Docs & Invoice" },
  { step: 4, label: "Approved" },
  { step: 5, label: "Completed" },
];

export const FLIGHT_MILESTONES: ProgressMilestone[] = [
  { step: 1, label: "Requested" },
  { step: 2, label: "Sourcing Fares" },
  { step: 3, label: "Quote & Invoice" },
  { step: 4, label: "Approved / Paid" },
  { step: 5, label: "Ticketed" },
];

interface DossierProgressRailProps {
  milestones: ProgressMilestone[];
  currentStep: number;
  variant?: "compact" | "detailed";
}

export function DossierProgressRail({
  milestones,
  currentStep,
  variant = "compact",
}: DossierProgressRailProps) {
  if (currentStep <= 0 || milestones.length === 0) {
    return null;
  }

  const clampedStep = Math.min(Math.max(currentStep, 1), milestones.length);
  const activeMilestone =
    milestones.find((m) => m.step === clampedStep) ??
    milestones[milestones.length - 1];

  if (variant === "compact") {
    return (
      <div
        className="space-y-1.5 max-w-md"
        aria-label={`Stage ${clampedStep} of ${milestones.length}: ${activeMilestone.label}`}
      >
        <div className="flex items-center justify-between gap-3 text-[12px]">
          <span className="font-medium text-navy/85">
            {activeMilestone.label}
          </span>
          <span className="font-mono text-[11.5px] text-ink-muted tabular-nums">
            Stage {clampedStep} of {milestones.length}
          </span>
        </div>
        <ol className="grid grid-cols-5 gap-1.5" aria-hidden="true">
          {milestones.map((m) => {
            const isComplete = clampedStep > m.step;
            const isCurrent = clampedStep === m.step;
            const barClass = isComplete
              ? "bg-verified"
              : isCurrent
              ? clampedStep === milestones.length
                ? "bg-verified"
                : "bg-navy"
              : "bg-stone-subtle";

            return (
              <li
                key={m.step}
                className={`h-1.5 rounded-full transition-colors duration-200 ${barClass}`}
              />
            );
          })}
        </ol>
      </div>
    );
  }

  return (
    <ol
      className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-2"
      aria-label="Application progress milestones"
    >
      {milestones.map((m, idx) => {
        const isDone = clampedStep > m.step || (clampedStep === milestones.length && m.step === milestones.length);
        const isCurrent = clampedStep === m.step && !isDone;
        const isReached = clampedStep >= m.step;
        const isLast = idx === milestones.length - 1;

        return (
          <li
            key={m.step}
            aria-current={clampedStep === m.step ? "step" : undefined}
            className="relative flex sm:flex-col items-center sm:items-start gap-2.5 sm:gap-2"
          >
            {/* Desktop connecting rail */}
            {!isLast && (
              <span
                aria-hidden="true"
                className={`hidden sm:block absolute top-3 left-7 right-2 h-[1.5px] ${
                  clampedStep > m.step ? "bg-verified/70" : "bg-stone-line"
                }`}
              />
            )}

            <span
              className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-semibold shrink-0 transition-colors ${
                isDone
                  ? "bg-verified text-paper"
                  : isCurrent
                  ? "bg-navy text-paper ring-2 ring-brass/45"
                  : "bg-paper text-ink-muted ring-1 ring-inset ring-stone-line"
              }`}
            >
              {isDone ? <Check className="w-3.5 h-3.5" /> : m.step}
            </span>

            <span
              className={`text-[13px] leading-snug ${
                clampedStep === m.step
                  ? "font-semibold text-navy"
                  : isReached
                  ? "text-navy/85 font-medium"
                  : "text-ink-muted"
              }`}
            >
              {m.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
