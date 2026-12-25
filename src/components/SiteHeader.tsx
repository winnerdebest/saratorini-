import React from "react";
import Link from "next/link";
import { Role } from "@prisma/client";
import { BrandMark } from "./BrandMark";
import { UserAvatar } from "./UserAvatar";
import { LogoutButton } from "./LogoutButton";
import { MobileNavMenu } from "./MobileNavMenu";
import { HeaderNavLinks } from "./HeaderNavLinks";
import { SafeUser } from "@/lib/auth";

interface SiteHeaderProps {
  user: SafeUser | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  const isAdmin = user?.role === Role.ADMIN;
  const brandHref = !user ? "/" : isAdmin ? "/admin" : "/portal";
  const firstName = user?.fullName.trim().split(/\s+/)[0] || "Account";

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-b border-stone-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-[68px] md:h-[74px] flex items-center justify-between gap-3 sm:gap-4 lg:gap-6">
        <Link href={brandHref} className="shrink-0">
          {!user ? (
            <>
              <span className="sm:hidden">
                <BrandMark compact />
              </span>
              <span className="hidden sm:inline-flex">
                <BrandMark />
              </span>
            </>
          ) : (
            <>
              <span className="lg:hidden">
                <BrandMark compact />
              </span>
              <span className="hidden lg:inline-flex">
                <BrandMark />
              </span>
            </>
          )}
        </Link>

        {!user ? (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[14.5px] font-medium text-ink-muted"
          >
            <Link href="/" className="hover:text-navy transition-colors">
              Home
            </Link>
            <Link
              href="/services?category=passport"
              className="hover:text-navy transition-colors"
            >
              Passports
            </Link>
            <Link
              href="/services?category=visa"
              className="hover:text-navy transition-colors"
            >
              Visas
            </Link>
            <Link href="/flights" className="hover:text-navy transition-colors">
              Flights
            </Link>
            <Link
              href="/#how-it-works"
              className="hover:text-navy transition-colors"
            >
              How It Works
            </Link>
          </nav>
        ) : (
          <HeaderNavLinks role={isAdmin ? "ADMIN" : "CLIENT"} />
        )}

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {!user ? (
            <>
              <Link
                href="/login"
                className="hidden md:inline-flex items-center px-3.5 py-2 text-[14px] font-medium text-navy hover:text-burgundy transition-colors whitespace-nowrap"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-[14px] font-medium bg-navy text-paper rounded-[4px] hover:bg-navy-hover transition-colors whitespace-nowrap"
              >
                Get Started
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/portal/profile"
                aria-label={`${user.fullName} profile`}
                title={user.fullName}
                className={`inline-flex items-center justify-center gap-2 w-11 h-11 md:w-10 md:h-10 lg:w-auto lg:h-10 lg:px-2 lg:pr-3 rounded-full lg:rounded-[4px] border border-stone-line bg-surface transition-colors whitespace-nowrap ${
                  isAdmin ? "hover:border-burgundy" : "hover:border-brass"
                }`}
              >
                <UserAvatar
                  userId={user.id}
                  fullName={user.fullName}
                  hasAvatar={Boolean(user.avatarStorageKey)}
                  cacheKey={user.updatedAt}
                  size="sm"
                />
                <span className="hidden lg:inline text-[13.5px] font-medium text-navy max-w-[110px] truncate">
                  {firstName}
                </span>
              </Link>
              <span
                className="hidden md:inline-flex lg:hidden shrink-0"
                title="Sign out"
              >
                <LogoutButton compact />
              </span>
              <span className="hidden lg:inline-flex shrink-0 [&_button]:whitespace-nowrap">
                <LogoutButton />
              </span>
            </div>
          )}

          <MobileNavMenu
            isLoggedIn={Boolean(user)}
            isAdmin={isAdmin}
            userName={user?.fullName}
          />
        </div>
      </div>
    </header>
  );
}
