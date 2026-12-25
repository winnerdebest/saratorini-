"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, AlertCircle } from "lucide-react";
import { Spinner } from "./Spinner";

export function AdminClientAvatarControl({
  clientId,
  hasAvatar,
}: {
  clientId: string;
  hasAvatar: boolean;
}) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setDone(false);
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("avatar", file);
      const res = await fetch(`/api/admin/users/${clientId}/avatar`, {
        method: "PATCH",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update portrait.");
        return;
      }
      setDone(true);
      router.refresh();
    } catch {
      setError("Network error updating portrait.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-1.5 pt-2">
      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={`admin-avatar-${clientId}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-navy bg-paper border border-brass rounded-[4px] hover:bg-brass-soft cursor-pointer transition-colors"
        >
          {uploading ? (
            <Spinner className="w-3.5 h-3.5 text-brass" />
          ) : (
            <Camera className="w-3.5 h-3.5 text-brass" />
          )}
          <span>
            {uploading
              ? "Updating portrait..."
              : hasAvatar
              ? "Admin: Replace Client Portrait"
              : "Admin: Upload Client Portrait"}
          </span>
        </label>
        <input
          id={`admin-avatar-${clientId}`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={handleFileChange}
          className="sr-only"
        />

        {done && (
          <span className="inline-flex items-center gap-1 text-[12.5px] text-verified">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Portrait updated
          </span>
        )}
      </div>

      {error && (
        <p className="inline-flex items-center gap-1 text-[12.5px] text-burgundy">
          <AlertCircle className="w-3.5 h-3.5" />
          {error}
        </p>
      )}
    </div>
  );
}
