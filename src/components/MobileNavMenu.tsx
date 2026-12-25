"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ShieldCheck,
  LayoutDashboard,
  FilePlus2,
  Plane,
  User,
  ClipboardList,
  Briefcase,
  Settings,
  ExternalLink,
} from "lucide-react";
import { LogoutButton } from "./LogoutButton";
import {
  type AuthNavIconKey,
  getAuthNavItems,
  isAuthNavItemActive,
} from "./HeaderNavLinks";

interface MobileNavMenuProps {
  isLoggedIn: boolean;
  isAdmin: boolean;
  userName?: string;
}

function NavIcon({ icon, className }: { icon: AuthNavIconKey; className?: string }) {
  switch (icon) {
    case "dashboard":
      return <LayoutDashboard className={className} />;
    case "apply":
      return <FilePlus2 className={className} />;
    case "flight":
      return <Plane className={className} />;
    case "profile":
      return <User className={className} />;
    case "queue":
      return <ClipboardList className={className} />;
    case "services":
      return <Briefcase className={className} />;
    case "settings":
      return <Settings className={className} />;
    case "client-view":
      return <ExternalLink className={className} />;
  }
}

export function MobileNavMenu({
  isLoggedIn,
  isAdmin,
  userName,
}: MobileNavMenuProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const role = isAdmin ? "ADMIN" : "CLIENT";
  const authItems = getAuthNavItems(role);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        className="w-11 h-11 inline-flex items-center justify-center rounded-[4px] border border-stone-line bg-surface text-navy hover:border-brass cursor-pointer"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Smooth backdrop */}
      <div
        aria-hidden={!open}
        onClick={() => setOpen(false)}
        className={`fixed inset-0 top-[68px] z-40 bg-navy/40 backdrop-blur-[2px] ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        style={{
          transition: "opacity 220ms cubic-bezier(0.32, 0.72, 0, 1)",
        }}
      />

      {/* Smooth slide-down drawer */}
      <div
        aria-hidden={!open}
        className={`fixed inset-x-0 top-[68px] z-50 bg-paper border-b border-stone-line shadow-[0_20px_40px_rgba(14,27,51,0.22)] ${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-3 pointer-events-none"
        }`}
        style={{
          transition:
            "opacity 200ms cubic-bezier(0.32, 0.72, 0, 1), transform 240ms cubic-bezier(0.32, 0.72, 0, 1)",
        }}
      >
        {!isLoggedIn ? (
          <nav
            aria-label="Mobile navigation"
            className="max-w-6xl mx-auto px-5 py-4 flex flex-col divide-y divide-stone-subtle"
          >
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="py-3.5 text-[16px] font-medium text-navy"
            >
              Home
            </Link>
            <Link
              href="/services?category=passport"
              onClick={() => setOpen(false)}
              className="py-3.5 text-[16px] font-medium text-navy"
            >
              Passports
            </Link>
            <Link
              href="/services?category=visa"
              onClick={() => setOpen(false)}
              className="py-3.5 text-[16px] font-medium text-navy"
            >
              Travel Visas
            </Link>
            <Link
              href="/flights"
              onClick={() => setOpen(false)}
              className="py-3.5 text-[16px] font-medium text-navy"
            >
              Flight Bookings
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setOpen(false)}
              className="py-3.5 text-[16px] font-medium text-navy"
            >
              How It Works
            </Link>

            <div className="pt-4 pb-2 flex flex-col gap-2.5">
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className="w-full py-3 px-4 text-center bg-navy text-paper text-[15px] font-medium rounded-[4px]"
              >
                Create Account
              </Link>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="w-full py-3 px-4 text-center border border-brass bg-surface text-navy text-[15px] font-medium rounded-[4px]"
              >
                Log in to Your Account
              </Link>
            </div>
          </nav>
        ) : (
          <nav
            aria-label={isAdmin ? "Admin mobile navigation" : "Portal mobile navigation"}
            className="max-w-6xl mx-auto px-5 py-4 flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2 pb-3 mb-1 border-b border-stone-subtle">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted flex items-center gap-1.5">
                  {isAdmin && <ShieldCheck className="w-3.5 h-3.5 text-burgundy shrink-0" />}
                  <span>{isAdmin ? "Officer Admin Desk" : "Client Portal"}</span>
                </p>
                {userName && (
                  <p className="text-[15px] font-medium text-navy truncate mt-0.5">
                    {userName}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              {authItems.map((item) => {
                const active = isAuthNavItemActive(pathname, item.href, role);
                const activeClasses = isAdmin
                  ? "bg-burgundy-soft/90 text-navy font-semibold border border-burgundy/25"
                  : "bg-brass-soft/90 text-navy font-semibold border border-brass/35";

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-[4px] text-[15.5px] transition-colors ${
                      active
                        ? activeClasses
                        : "text-navy font-medium hover:bg-paper-deep/70 border border-transparent"
                    }`}
                  >
                    <NavIcon
                      icon={item.icon}
                      className={`w-4 h-4 shrink-0 ${
                        active
                          ? isAdmin
                            ? "text-burgundy"
                            : "text-brass"
                          : "text-ink-muted"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-3 mt-1 border-t border-stone-subtle flex justify-center">
              <LogoutButton />
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
