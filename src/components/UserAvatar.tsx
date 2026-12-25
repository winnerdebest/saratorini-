import React from "react";
import { getInitials } from "@/lib/format";

interface UserAvatarProps {
  userId: string;
  fullName: string;
  hasAvatar: boolean;
  cacheKey?: string | Date;
  size?: "sm" | "md" | "lg" | "xl" | "portrait" | "portrait-lg";
  variant?: "circle" | "portrait";
}

const SIZE_MAP = {
  sm: "w-9 h-9 text-xs",
  md: "w-12 h-12 text-sm",
  lg: "w-20 h-20 text-xl",
  xl: "w-28 h-28 text-2xl",
  portrait: "w-28 h-28 sm:w-28 sm:h-32 text-2xl",
  "portrait-lg": "w-32 h-32 sm:w-36 sm:h-40 text-3xl",
};

export function UserAvatar({
  userId,
  fullName,
  hasAvatar,
  cacheKey,
  size = "md",
  variant = "circle",
}: UserAvatarProps) {
  const version = cacheKey
    ? typeof cacheKey === "string"
      ? cacheKey
      : String(cacheKey.getTime())
    : "1";

  const isPortrait =
    variant === "portrait" || size === "portrait" || size === "portrait-lg";

  const shapeClass = isPortrait
    ? "rounded-[8px] border border-stone-line ring-2 ring-brass/35 shadow-[0_6px_18px_rgba(14,27,51,0.12)]"
    : "rounded-full border border-brass/70";

  if (hasAvatar) {
    return (
      <img
        src={`/api/users/${userId}/avatar?v=${encodeURIComponent(version)}`}
        alt={`${fullName} portrait`}
        className={`${SIZE_MAP[size]} ${shapeClass} object-cover object-center bg-paper-deep shrink-0`}
      />
    );
  }

  return (
    <div
      aria-label={fullName}
      className={`${SIZE_MAP[size]} ${shapeClass} bg-navy text-paper flex flex-col items-center justify-center font-serif font-medium tracking-wider shrink-0 select-none`}
    >
      <span>{getInitials(fullName)}</span>
      {isPortrait && (
        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-brass-light mt-1">
          Portrait
        </span>
      )}
    </div>
  );
}
