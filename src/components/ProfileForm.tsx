"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import { UserAvatar } from "./UserAvatar";
import { Spinner } from "./Spinner";

interface ProfileFormProps {
  user: {
    id: string;
    fullName: string;
    email: string;
    phone: string | null;
    whatsapp: string | null;
    nationality: string | null;
    avatarStorageKey: string | null;
    updatedAt: string;
  };
}

export function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone || "");
  const [whatsapp, setWhatsapp] = useState(user.whatsapp || "");
  const [nationality, setNationality] = useState(user.nationality || "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [portraitLocked, setPortraitLocked] = useState(
    Boolean(user.avatarStorageKey)
  );

  function handleAvatarPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setAvatarFile(file);
    setSaved(false);
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
    } else {
      setAvatarPreview(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("fullName", fullName);
      fd.append("phone", phone);
      fd.append("whatsapp", whatsapp);
      fd.append("nationality", nationality);
      if (avatarFile) {
        fd.append("avatar", avatarFile);
      }
      const res = await fetch("/api/profile", {
        method: "PATCH",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save profile changes.");
        return;
      }
      setSaved(true);
      if (avatarFile) {
        setPortraitLocked(true);
      }
      setAvatarFile(null);
      router.refresh();
    } catch {
      setError("Network error saving your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-[4px] border border-burgundy/40 bg-burgundy-soft text-burgundy text-[14px]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {saved && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-[4px] border border-verified/40 bg-verified-soft text-verified text-[14px]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>Your profile details and portrait have been updated.</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center gap-5 p-5 bg-paper border border-stone-line rounded-[4px]">
        <div className="shrink-0">
          {avatarPreview ? (
            <img
              src={avatarPreview}
              alt="New portrait preview"
              className="w-32 h-32 sm:w-36 sm:h-40 rounded-[8px] object-cover object-center border border-stone-line ring-2 ring-brass/35 shadow-[0_6px_18px_rgba(14,27,51,0.12)]"
            />
          ) : (
            <UserAvatar
              userId={user.id}
              fullName={user.fullName}
              hasAvatar={Boolean(user.avatarStorageKey)}
              cacheKey={user.updatedAt}
              size="portrait-lg"
              variant="portrait"
            />
          )}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-[21px] text-navy">Client Portrait Photo</h2>
            {portraitLocked && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.07em] px-2.5 py-0.5 rounded-[3px] border border-verified/50 bg-verified-soft text-verified font-semibold">
                <Lock className="w-3 h-3" />
                Locked
              </span>
            )}
          </div>

          {portraitLocked ? (
            <p className="text-[13.5px] text-ink-muted max-w-md leading-relaxed">
              Your profile photo has been saved and locked for identity
              verification. Only an administrator can change it once uploaded.
            </p>
          ) : (
            <>
              <p className="text-[13.5px] text-ink-muted max-w-md leading-relaxed">
                Upload a clear portrait photo for your account. Once saved, your
                photo is locked and can only be changed by an administrator.
              </p>
              <label
                htmlFor="profile-avatar-upload"
                className="inline-flex items-center gap-2 px-3.5 py-2 text-[13.5px] font-medium text-navy bg-surface border border-brass rounded-[4px] hover:bg-brass-soft cursor-pointer transition-colors"
              >
                <Camera className="w-4 h-4 text-brass" />
                <span>{avatarPreview ? "Choose Different Photo Before Saving" : "Upload Portrait Photo (One-Time)"}</span>
              </label>
              <input
                id="profile-avatar-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleAvatarPick}
                className="sr-only"
              />
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="prof-name" className="block text-[13px] font-medium text-navy mb-1.5">
            Full legal name
          </label>
          <input
            id="prof-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-[13px] font-medium text-navy mb-1.5">
            Account email (login identifier)
          </label>
          <input
            type="email"
            disabled
            value={user.email}
            className="w-full px-3.5 py-2.5 bg-paper-deep border border-stone-line rounded-[4px] text-[15px] text-ink-muted cursor-not-allowed"
          />
        </div>

        <div>
          <label htmlFor="prof-phone" className="block text-[13px] font-medium text-navy mb-1.5">
            Phone number
          </label>
          <input
            id="prof-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div>
          <label htmlFor="prof-whatsapp" className="block text-[13px] font-medium text-navy mb-1.5">
            Alternate phone (optional)
          </label>
          <input
            id="prof-whatsapp"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="prof-nat" className="block text-[13px] font-medium text-navy mb-1.5">
            Nationality
          </label>
          <input
            id="prof-nat"
            type="text"
            value={nationality}
            onChange={(e) => setNationality(e.target.value)}
            placeholder="e.g., United Kingdom, Nigeria, United States"
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover disabled:opacity-70 cursor-pointer"
        >
          {saving && <Spinner />}
          <span>{saving ? "Saving your profile..." : "Save Profile Changes"}</span>
        </button>
      </div>
    </form>
  );
}
