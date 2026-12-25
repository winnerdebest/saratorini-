"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, AlertCircle, Lock } from "lucide-react";
import { Spinner } from "./Spinner";

export function LoginForm({ nextUrl }: { nextUrl?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }

      const safeNext =
        nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")
          ? nextUrl
          : null;

      if (safeNext) {
        router.push(safeNext);
      } else if (data.user?.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/portal");
      }
      router.refresh();
    } catch {
      setError("Network error while signing in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="animate-notice-in flex items-start gap-2.5 p-3.5 rounded-[4px] border border-burgundy/40 bg-burgundy-soft text-burgundy text-[13.5px]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label htmlFor="login-email" className="block text-[13px] font-medium text-navy mb-1.5">
          Email address
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.com"
          className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/60 focus:border-navy"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="block text-[13px] font-medium text-navy mb-1.5">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/60 focus:border-navy"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 bg-navy text-paper font-medium text-[15px] rounded-[4px] hover:bg-navy-hover disabled:opacity-70 cursor-pointer flex items-center justify-center gap-2"
      >
        {loading ? <Spinner /> : <Lock className="w-4 h-4" />}
        <span>{loading ? "Signing you in..." : "Sign in to Client Portal"}</span>
      </button>

      <p className="text-[13.5px] text-ink-muted text-center pt-2 border-t border-stone-subtle">
        New applicant?{" "}
        <Link
          href={nextUrl ? `/register?next=${encodeURIComponent(nextUrl)}` : "/register"}
          className="text-navy font-medium underline underline-offset-4 decoration-brass hover:text-burgundy"
        >
          Create your Santorini account
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ nextUrl }: { nextUrl?: string }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [nationality, setNationality] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    setAvatarFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatarPreview(url);
    } else {
      setAvatarPreview(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("fullName", fullName);
      fd.append("email", email);
      fd.append("password", password);
      fd.append("phone", phone);
      fd.append("whatsapp", whatsapp || phone);
      fd.append("nationality", nationality);
      if (avatarFile) {
        fd.append("avatar", avatarFile);
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        return;
      }

      const safeNext =
        nextUrl && nextUrl.startsWith("/") && !nextUrl.startsWith("//")
          ? nextUrl
          : "/portal";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Network error while creating account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="animate-notice-in flex items-start gap-2.5 p-3.5 rounded-[4px] border border-burgundy/40 bg-burgundy-soft text-burgundy text-[13.5px]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Profile Portrait Upload */}
      <div className="flex items-center gap-4 p-4 rounded-[6px] border border-stone-line bg-paper">
        <div className="w-20 h-24 rounded-[6px] border-2 border-brass/80 bg-paper-deep overflow-hidden flex items-center justify-center shrink-0">
          {avatarPreview ? (
            <img
              src={avatarPreview}
              alt="Profile preview"
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <Camera className="w-7 h-7 text-navy/60" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <label
            htmlFor="register-avatar"
            className="block text-[13.5px] font-medium text-navy"
          >
            Client Profile Photo
          </label>
          <p className="text-[12.5px] text-ink-muted mt-0.5">
            One-time upload (JPG, PNG, or WEBP, max 5 MB). Once saved, only an
            administrator can change it.
          </p>
          <label
            htmlFor="register-avatar"
            className="inline-block mt-2 px-3 py-1 text-[12.5px] font-medium text-navy border border-brass rounded-[3px] hover:bg-brass-soft cursor-pointer transition-colors"
          >
            {avatarFile ? "Change portrait" : "Upload portrait"}
          </label>
          <input
            id="register-avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAvatarChange}
            className="sr-only"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label htmlFor="reg-name" className="block text-[13px] font-medium text-navy mb-1.5">
            Full legal name
          </label>
          <input
            id="reg-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="As shown on your identity document"
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/60 focus:border-navy"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="reg-email" className="block text-[13px] font-medium text-navy mb-1.5">
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/60 focus:border-navy"
          />
        </div>

        <div>
          <label htmlFor="reg-phone" className="block text-[13px] font-medium text-navy mb-1.5">
            Phone number
          </label>
          <input
            id="reg-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+44 7700 900123"
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/60 focus:border-navy"
          />
        </div>

        <div>
          <label htmlFor="reg-whatsapp" className="block text-[13px] font-medium text-navy mb-1.5">
            Alternate phone (optional)
          </label>
          <input
            id="reg-whatsapp"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="Same as phone if blank"
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/60 focus:border-navy"
          />
        </div>

        <div>
          <label htmlFor="reg-nationality" className="block text-[13px] font-medium text-navy mb-1.5">
            Current nationality
          </label>
          <input
            id="reg-nationality"
            type="text"
            required
            value={nationality}
            onChange={(e) => setNationality(e.target.value)}
            placeholder="e.g., United Kingdom, Nigeria, USA"
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/60 focus:border-navy"
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-[13px] font-medium text-navy mb-1.5">
            Password (min. 8 characters)
          </label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a secure password"
            className="w-full px-3.5 py-2.5 bg-paper border border-stone-line rounded-[4px] text-[15px] text-navy placeholder:text-ink-muted/60 focus:border-navy"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 bg-navy text-paper font-medium text-[15px] rounded-[4px] hover:bg-navy-hover disabled:opacity-70 cursor-pointer inline-flex items-center justify-center gap-2"
      >
        {loading && <Spinner />}
        <span>
          {loading
            ? avatarFile
              ? "Uploading portrait & creating account..."
              : "Creating your account..."
            : "Create Account & Continue"}
        </span>
      </button>

      <p className="text-[13.5px] text-ink-muted text-center pt-2 border-t border-stone-subtle">
        Already registered?{" "}
        <Link
          href={nextUrl ? `/login?next=${encodeURIComponent(nextUrl)}` : "/login"}
          className="text-navy font-medium underline underline-offset-4 decoration-brass hover:text-burgundy"
        >
          Sign in to view your dossiers
        </Link>
      </p>
    </form>
  );
}
