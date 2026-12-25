"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, ShieldCheck } from "lucide-react";
import { LogoutButton } from "./LogoutButton";

interface MobileNavMenuProps {
  isLoggedIn: boolean;
  isAdmin: boolean;
  userName?: string;
}

export function MobileNavMenu({
  isLoggedIn,
  isAdmin,
  userName,
}: MobileNavMenuProps) {
  const [open, setOpen] = useState(false);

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
            {!isLoggedIn ? (
              <>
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
              </>
            ) : (
              <>
                <Link
                  href="/portal"
                  onClick={() => setOpen(false)}
                  className="w-full py-3 px-4 text-center bg-navy text-paper text-[15px] font-medium rounded-[4px]"
                >
                  Open My Portal {userName ? `(${userName.split(" ")[0]})` : ""}
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setOpen(false)}
                    className="w-full py-3 px-4 inline-flex items-center justify-center gap-2 bg-burgundy text-paper text-[15px] font-medium rounded-[4px]"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Officer Admin Desk</span>
                  </Link>
                )}
                <div className="flex justify-center pt-1">
                  <LogoutButton />
                </div>
              </>
            )}
          </div>
        </nav>
      </div>
    </div>
  );
}
