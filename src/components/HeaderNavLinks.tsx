"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export type AuthNavRole = "CLIENT" | "ADMIN";

export type AuthNavIconKey =
  | "dashboard"
  | "apply"
  | "flight"
  | "profile"
  | "queue"
  | "services"
  | "settings"
  | "client-view";

export interface AuthNavItem {
  label: string;
  href: string;
  icon: AuthNavIconKey;
}

export const CLIENT_NAV_ITEMS: AuthNavItem[] = [
  { label: "Dashboard", href: "/portal", icon: "dashboard" },
  { label: "New Application", href: "/portal/apply", icon: "apply" },
  { label: "Book a Flight", href: "/portal/flights/new", icon: "flight" },
  { label: "Profile", href: "/portal/profile", icon: "profile" },
];

export const ADMIN_NAV_ITEMS: AuthNavItem[] = [
  { label: "Review Queue", href: "/admin", icon: "queue" },
  { label: "Services", href: "/admin/services", icon: "services" },
  { label: "Settings", href: "/admin/settings", icon: "settings" },
  { label: "Client View", href: "/portal", icon: "client-view" },
];

export function getAuthNavItems(role: AuthNavRole): AuthNavItem[] {
  return role === "ADMIN" ? ADMIN_NAV_ITEMS : CLIENT_NAV_ITEMS;
}

export function isAuthNavItemActive(
  pathname: string | null,
  href: string,
  role: AuthNavRole
): boolean {
  if (!pathname) return false;

  if (role === "CLIENT") {
    if (href === "/portal") {
      return (
        pathname === "/portal" ||
        pathname.startsWith("/portal/applications/") ||
        (pathname.startsWith("/portal/flights/") &&
          pathname !== "/portal/flights/new" &&
          !pathname.startsWith("/portal/flights/new/"))
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  if (href === "/admin") {
    return (
      pathname === "/admin" ||
      pathname.startsWith("/admin/applications/") ||
      pathname.startsWith("/admin/flights/") ||
      pathname.startsWith("/admin/clients/")
    );
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

interface HeaderNavLinksProps {
  role: AuthNavRole;
}

export function HeaderNavLinks({ role }: HeaderNavLinksProps) {
  const pathname = usePathname();
  const items = getAuthNavItems(role);
  const isAdmin = role === "ADMIN";

  return (
    <nav
      aria-label={isAdmin ? "Admin navigation" : "Portal navigation"}
      className="hidden md:flex items-center gap-1 lg:gap-1.5 text-[13.5px] lg:text-[14px]"
    >
      {items.map((item) => {
        const active = isAuthNavItemActive(pathname, item.href, role);
        const activeClasses = isAdmin
          ? "text-navy font-semibold bg-burgundy-soft/80 after:bg-burgundy"
          : "text-navy font-semibold bg-brass-soft/85 after:bg-brass";

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex items-center px-2.5 lg:px-3 py-2 rounded-[4px] whitespace-nowrap transition-colors ${
              active
                ? `${activeClasses} after:content-[''] after:absolute after:inset-x-2.5 after:bottom-0 after:h-[2px] after:rounded-full`
                : "text-ink-muted font-medium hover:text-navy hover:bg-paper-deep/70"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
