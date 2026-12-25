import React from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { FlightBookingForm } from "@/components/FlightBookingForm";
import { StatusStamp } from "@/components/StatusStamp";
import { requireUser } from "@/lib/auth";
import { getActiveClientSlots } from "@/lib/limits";
import { FLIGHT_STATUS_META } from "@/lib/format";
import { ArrowLeft, Lock } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewFlightBookingPage({
  searchParams,
}: {
  searchParams: Promise<{ origin?: string; destination?: string; date?: string }>;
}) {
  const { origin, destination, date } = await searchParams;
  const user = await requireUser("/portal/flights/new");
  const { activeFlight } = await getActiveClientSlots(user.id);

  if (activeFlight) {
    const meta = FLIGHT_STATUS_META[activeFlight.status];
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
            <div className="p-7 sm:p-9 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[12.5px] font-semibold text-burgundy">
                  <Lock className="w-4 h-4" />
                  {activeFlight.trackingCode}
                </span>
                <StatusStamp label={meta.stamp} tone={meta.tone} />
              </div>

              <h1 className="font-serif text-[30px] text-navy leading-tight">
                You already have an active flight booking
              </h1>

              <p className="text-[15px] text-ink-muted leading-relaxed">
                Your current flight request (
                <strong className="text-navy">
                  {activeFlight.origin} &rarr; {activeFlight.destination}
                </strong>
                ) is still open. You can submit another flight booking once our
                admin desk clears and completes your current booking.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/portal/flights/${activeFlight.id}`}
                  className="px-5 py-3 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors"
                >
                  View Active Flight
                </Link>
                <Link
                  href="/portal"
                  className="px-5 py-3 border border-brass text-navy text-[14.5px] font-medium rounded-[4px] hover:bg-brass-soft transition-colors"
                >
                  Return to Portal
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
      <main className="flex-1 max-w-4xl w-full mx-auto px-5 sm:px-8 py-12">
        <Link
          href="/portal"
          className="inline-flex items-center gap-2 text-[14px] text-ink-muted hover:text-navy mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Client Portal</span>
        </Link>

        <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
          <div className="h-1.5 bg-navy" />
          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-1.5">
              <h1 className="font-serif text-[34px] text-navy leading-tight">
                Request an International Flight Booking
              </h1>
              <p className="text-[15px] text-ink-muted max-w-[64ch]">
                Tell our travel team your route, dates, passengers, and cabin
                preference. We check live airlines and send your flight quote
                and invoice right inside your portal.
              </p>
            </div>

            <FlightBookingForm
              initialOrigin={origin}
              initialDestination={destination}
              initialDate={date}
              user={{
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                whatsapp: user.whatsapp,
                nationality: user.nationality,
              }}
            />
          </div>
        </div>
      </main>
    </>
  );
}
