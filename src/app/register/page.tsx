import React from "react";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { RegisterForm } from "@/components/AuthForms";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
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
    redirect("/portal");
  }

  return (
    <>
      <SiteHeader user={null} />
      <main className="flex-1 security-watermark flex items-center justify-center px-5 py-10 sm:py-14">
        <div className="w-full max-w-[540px] bg-surface border border-stone-line rounded-[6px] overflow-hidden shadow-[0_14px_34px_rgba(14,27,51,0.06)]">
          <div className="h-1.5 bg-burgundy" />
          <div className="p-7 sm:p-9 space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-serif text-[30px] text-navy leading-tight">
                Create your account
              </h1>
              <p className="text-[14.5px] text-ink-muted leading-relaxed">
                Create an account to apply for a passport, request a visa, or
                book a flight. You can log back in anytime to check updates and
                approvals.
              </p>
            </div>
            <RegisterForm nextUrl={next} />
          </div>
        </div>
      </main>
    </>
  );
}
