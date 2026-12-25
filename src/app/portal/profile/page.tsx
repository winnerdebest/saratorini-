import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { ProfileForm } from "@/components/ProfileForm";
import { UserAvatar } from "@/components/UserAvatar";
import { requireUser } from "@/lib/auth";
import { getActiveClientSlots } from "@/lib/limits";
import { Role } from "@prisma/client";
import { ArrowLeft, Lock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PortalProfilePage() {
  const user = await requireUser("/portal/profile");
  const { activeApplication, activeFlight } = await getActiveClientSlots(user.id);
  const isLockedByPackage =
    user.role !== Role.ADMIN && Boolean(activeApplication || activeFlight);

  if (isLockedByPackage) {
    const openRefs = [
      activeApplication?.trackingCode,
      activeFlight?.trackingCode,
    ].filter(Boolean);

    return (
      <>
        <SiteHeader user={user} />
        <main className="flex-1 max-w-2xl w-full mx-auto px-5 sm:px-8 py-12">
          <Link
            href="/portal"
            className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Client Portal</span>
          </Link>

          <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
            <div className="h-1.5 bg-navy" />
            <div className="p-7 sm:p-9 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <UserAvatar
                  userId={user.id}
                  fullName={user.fullName}
                  hasAvatar={Boolean(user.avatarStorageKey)}
                  cacheKey={user.updatedAt}
                  size="portrait"
                  variant="portrait"
                />
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] uppercase tracking-[0.07em] px-2.5 py-0.5 rounded-[3px] border border-navy/40 bg-navy/[0.05] text-navy font-semibold">
                    <Lock className="w-3.5 h-3.5" />
                    Profile Locked
                  </span>
                  <h1 className="font-serif text-[28px] text-navy leading-tight">
                    Profile editing is locked while your package is open
                  </h1>
                </div>
              </div>

              <p className="text-[15px] text-ink-muted leading-relaxed">
                Because you currently have an active file open (
                <span className="font-mono text-navy font-medium">
                  {openRefs.join(" · ")}
                </span>
                ), your profile details and portrait are locked to keep your
                passport and flight records consistent during review and
                delivery. You can edit your profile again once our team clears
                your current package.
              </p>

              <div className="pt-1">
                <Link
                  href="/portal"
                  className="inline-flex items-center justify-center px-5 py-3 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                >
                  Return to My Portal
                </Link>
              </div>
            </div>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader user={user} />
      <main className="flex-1 max-w-3xl w-full mx-auto px-5 sm:px-8 py-12">
        <Link
          href="/portal"
          className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Client Portal</span>
        </Link>

        <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-1.5 bg-navy" />
          <div className="p-7 sm:p-9 space-y-6">
            <div className="space-y-1">
              <h1 className="font-serif text-[32px] text-navy">
                Client Profile &amp; Portrait
              </h1>
              <p className="text-[14.5px] text-ink-muted">
                Keep your contact numbers and portrait photograph up to date for
                smooth verification and invoicing.
              </p>
            </div>

            <ProfileForm
              user={{
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                whatsapp: user.whatsapp,
                nationality: user.nationality,
                avatarStorageKey: user.avatarStorageKey,
                updatedAt: user.updatedAt.toISOString(),
              }}
            />
          </div>
        </div>
      </main>
    </>
  );
}
