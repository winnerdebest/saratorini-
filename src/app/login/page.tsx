import React from "react";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";
import { Role } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const { next } = await searchParams;

  if (user) {
    if (next && next.startsWith("/") && !next.startsWith("//")) {
      redirect(next);
    }
    redirect(user.role === Role.ADMIN ? "/admin" : "/portal");
  }

  return (
    <>
      <SiteHeader user={null} />
      <main className="flex-1 security-watermark flex items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-[440px] bg-surface border border-stone-line rounded-[6px] overflow-hidden shadow-[0_14px_34px_rgba(14,27,51,0.06)]">
          <div className="h-1.5 bg-navy" />
          <div className="p-7 sm:p-9 space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-serif text-[30px] text-navy leading-tight">
                Log in to your account
              </h1>
              <p className="text-[14.5px] text-ink-muted leading-relaxed">
                Check your passport, visa, or flight application status, view
                invoices, and see your approval details.
              </p>
            </div>
            <LoginForm nextUrl={next} />
          </div>
        </div>
      </main>
    </>
  );
}
