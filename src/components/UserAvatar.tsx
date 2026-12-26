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
  portrait: "w-[72px] h-[86px] sm:w-28 sm:h-32 text-xl sm:text-2xl",
  "portrait-lg": "w-[76px] h-[90px] sm:w-32 sm:h-38 text-2xl sm:text-3xl",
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
    ? "rounded-[6px] ring-1 ring-inset ring-black/12 shadow-[0_4px_14px_rgba(14,27,51,0.1)]"
    : "rounded-full ring-1 ring-inset ring-brass/50";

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
      className={`${SIZE_MAP[size]} ${shapeClass} bg-navy text-paper ${
        isPortrait ? "security-watermark-dark" : ""
      } flex flex-col items-center justify-center font-serif font-medium tracking-wider shrink-0 select-none`}
    >
      <span>{getInitials(fullName)}</span>
      {isPortrait && (
        <span
          aria-hidden="true"
          className="w-7 h-px bg-brass-light/65 mt-2.5"
        />
      )}
    </div>
  );
}
