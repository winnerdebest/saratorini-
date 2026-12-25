import React from "react";

interface BrandMarkProps {
  compact?: boolean;
  light?: boolean;
}

export function BrandMark({ compact = false, light = false }: BrandMarkProps) {
  const strokePrimary = light ? "#F8F7F3" : "#0E1B33";
  const strokeAccent = "#A6833A";

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="18" cy="18" r="16" stroke={strokePrimary} strokeWidth="1.35" />
        <circle cx="18" cy="18" r="12.2" stroke={strokeAccent} strokeWidth="0.9" strokeDasharray="2 2" />
        <path
          d="M18 4.5L20.4 15.6L31.5 18L20.4 20.4L18 31.5L15.6 20.4L4.5 18L15.6 15.6L18 4.5Z"
          stroke={strokePrimary}
          strokeWidth="1.2"
          fill="none"
        />
        <circle cx="18" cy="18" r="2.6" fill={strokeAccent} />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-serif text-[20px] font-medium tracking-[0.09em] ${
            light ? "text-paper" : "text-navy"
          }`}
        >
          SANTORINI
        </span>
        {!compact && (
          <span
            className={`text-[11px] font-sans tracking-[0.04em] mt-0.5 ${
              light ? "text-paper/75" : "text-ink-muted"
            }`}
          >
            Passport &amp; Travel Agency
          </span>
        )}
      </span>
    </span>
  );
}
