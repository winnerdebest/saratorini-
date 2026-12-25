"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Spinner } from "./Spinner";

interface LogoutButtonProps {
  compact?: boolean;
}

export function LogoutButton({ compact = false }: LogoutButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-ink-muted hover:text-burgundy border border-transparent hover:border-stone-line rounded-[4px] transition-colors cursor-pointer disabled:opacity-50"
    >
      {loading ? <Spinner /> : <LogOut className="w-4 h-4" />}
      {!compact && <span>{loading ? "Signing out..." : "Sign out"}</span>}
    </button>
  );
}
