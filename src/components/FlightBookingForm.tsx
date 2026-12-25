"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Plane, Plus, Trash2 } from "lucide-react";
import { Spinner } from "./Spinner";

interface MultiLeg {
  origin: string;
  destination: string;
  date: string;
}

interface FlightBookingFormProps {
  initialOrigin?: string;
  initialDestination?: string;
  initialDate?: string;
  user: {
    fullName: string;
    email: string;
    phone: string | null;
    whatsapp: string | null;
    nationality: string | null;
  };
}

export function FlightBookingForm({
  initialOrigin = "",
  initialDestination = "",
  initialDate = "",
  user,
}: FlightBookingFormProps) {
  const router = useRouter();
  const [tripType, setTripType] = useState<"ROUND_TRIP" | "ONE_WAY" | "MULTI_CITY">(
    "ROUND_TRIP"
  );
  const [origin, setOrigin] = useState(initialOrigin);
  const [destination, setDestination] = useState(initialDestination);
  const [departureDate, setDepartureDate] = useState(initialDate);
  const [returnDate, setReturnDate] = useState("");
  const [isFlexibleDates, setIsFlexibleDates] = useState(false);
  const [multiLegs, setMultiLegs] = useState<MultiLeg[]>([
    { origin: "", destination: "", date: "" },
  ]);

  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [cabinClass, setCabinClass] = useState<
    "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST"
  >("ECONOMY");
  const [preferredAirline, setPreferredAirline] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || "");
  const [whatsapp, setWhatsapp] = useState(user.whatsapp || user.phone || "");
  const [passportCountry, setPassportCountry] = useState(user.nationality || "");

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/flights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripType,
          origin,
          destination,
          departureDate,
          returnDate: tripType === "ROUND_TRIP" ? returnDate : null,
          isFlexibleDates,
          multiCityLegs:
            tripType === "MULTI_CITY"
              ? multiLegs.filter((l) => l.origin && l.destination)
              : null,
          adults,
          children,
          infants,
          cabinClass,
          preferredAirline,
          specialRequests,
          fullName,
          email,
          phone,
          whatsapp: whatsapp || phone,
          passportCountry,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit airline booking request.");
        return;
      }
      router.push(`/portal/flights/${data.flight.id}?submitted=1`);
      router.refresh();
    } catch {
      setError("Network error submitting flight request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-[4px] border border-burgundy/40 bg-burgundy-soft text-burgundy text-[14px]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Trip Type Selector */}
      <div className="space-y-2.5">
        <label className="block text-[13px] font-medium text-navy">
          Itinerary Type
        </label>
        <div className="inline-flex flex-wrap gap-2">
          {(
            [
              ["ROUND_TRIP", "Round-Trip"],
              ["ONE_WAY", "One-Way"],
              ["MULTI_CITY", "Multi-City"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setTripType(val)}
              className={`px-4 py-2 text-[14px] font-medium rounded-[4px] border transition-colors cursor-pointer ${
                tripType === val
                  ? "bg-navy text-paper border-navy"
                  : "bg-surface text-navy border-stone-line hover:border-brass"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Route & Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fl-origin" className="block text-[13px] font-medium text-navy mb-1.5">
            Departure City / Airport *
          </label>
          <input
            id="fl-origin"
            type="text"
            required
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            placeholder="e.g., Lagos (LOS) or London (LHR)"
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div>
          <label htmlFor="fl-dest" className="block text-[13px] font-medium text-navy mb-1.5">
            Destination City / Airport *
          </label>
          <input
            id="fl-dest"
            type="text"
            required
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="e.g., Athens (ATH), Santorini (JTR), Dubai (DXB)"
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div>
          <label htmlFor="fl-dep" className="block text-[13px] font-medium text-navy mb-1.5">
            Departure Date *
          </label>
          <input
            id="fl-dep"
            type="date"
            required
            value={departureDate}
            onChange={(e) => setDepartureDate(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        {tripType === "ROUND_TRIP" && (
          <div>
            <label htmlFor="fl-ret" className="block text-[13px] font-medium text-navy mb-1.5">
              Return Date *
            </label>
            <input
              id="fl-ret"
              type="date"
              required
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
            />
          </div>
        )}
      </div>

      {tripType === "MULTI_CITY" && (
        <div className="space-y-3 p-5 bg-paper-deep border border-stone-line rounded-[6px]">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-[18px] text-navy">
              Additional Flight Legs
            </h3>
            <button
              type="button"
              onClick={() =>
                setMultiLegs((prev) => [
                  ...prev,
                  { origin: "", destination: "", date: "" },
                ])
              }
              className="inline-flex items-center gap-1 text-[13px] font-medium text-navy hover:text-burgundy cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add leg
            </button>
          </div>
          {multiLegs.map((leg, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <div className="sm:col-span-4">
                <label className="block text-[12px] text-ink-muted mb-1">From</label>
                <input
                  type="text"
                  value={leg.origin}
                  onChange={(e) =>
                    setMultiLegs((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, origin: e.target.value } : l))
                    )
                  }
                  placeholder="City or Airport"
                  className="w-full px-3 py-2 bg-surface border border-stone-line rounded-[4px] text-[14px]"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-[12px] text-ink-muted mb-1">To</label>
                <input
                  type="text"
                  value={leg.destination}
                  onChange={(e) =>
                    setMultiLegs((prev) =>
                      prev.map((l, i) =>
                        i === idx ? { ...l, destination: e.target.value } : l
                      )
                    )
                  }
                  placeholder="City or Airport"
                  className="w-full px-3 py-2 bg-surface border border-stone-line rounded-[4px] text-[14px]"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[12px] text-ink-muted mb-1">Date</label>
                <input
                  type="date"
                  value={leg.date}
                  onChange={(e) =>
                    setMultiLegs((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, date: e.target.value } : l))
                    )
                  }
                  className="w-full px-3 py-2 bg-surface border border-stone-line rounded-[4px] text-[14px]"
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                {multiLegs.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setMultiLegs((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="p-2 text-ink-muted hover:text-burgundy cursor-pointer"
                    aria-label="Remove leg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <label className="inline-flex items-center gap-2.5 text-[14px] text-navy cursor-pointer">
        <input
          type="checkbox"
          checked={isFlexibleDates}
          onChange={(e) => setIsFlexibleDates(e.target.checked)}
          className="w-4 h-4 accent-navy"
        />
        <span>My dates are flexible (±2 days) for better fare options</span>
      </label>

      {/* Passengers & Cabin */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-stone-subtle">
        <div>
          <label htmlFor="fl-adults" className="block text-[13px] font-medium text-navy mb-1.5">
            Adults (12+)
          </label>
          <input
            id="fl-adults"
            type="number"
            min={1}
            max={20}
            value={adults}
            onChange={(e) => setAdults(Number(e.target.value) || 1)}
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="fl-children" className="block text-[13px] font-medium text-navy mb-1.5">
            Children (2–11)
          </label>
          <input
            id="fl-children"
            type="number"
            min={0}
            max={20}
            value={children}
            onChange={(e) => setChildren(Number(e.target.value) || 0)}
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="fl-infants" className="block text-[13px] font-medium text-navy mb-1.5">
            Infants (&lt;2)
          </label>
          <input
            id="fl-infants"
            type="number"
            min={0}
            max={10}
            value={infants}
            onChange={(e) => setInfants(Number(e.target.value) || 0)}
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="fl-cabin" className="block text-[13px] font-medium text-navy mb-1.5">
            Cabin Class
          </label>
          <select
            id="fl-cabin"
            value={cabinClass}
            onChange={(e) =>
              setCabinClass(
                e.target.value as "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST"
              )
            }
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
          >
            <option value="ECONOMY">Economy</option>
            <option value="PREMIUM_ECONOMY">Premium Economy</option>
            <option value="BUSINESS">Business Class</option>
            <option value="FIRST">First Class</option>
          </select>
        </div>
      </div>

      {/* Preferences & Contact */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-subtle">
        <div>
          <label htmlFor="fl-airline" className="block text-[13px] font-medium text-navy mb-1.5">
            Preferred Airline (Optional)
          </label>
          <input
            id="fl-airline"
            type="text"
            value={preferredAirline}
            onChange={(e) => setPreferredAirline(e.target.value)}
            placeholder="e.g., Emirates, Qatar Airways, British Airways"
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div>
          <label htmlFor="fl-pass" className="block text-[13px] font-medium text-navy mb-1.5">
            Passport Country
          </label>
          <input
            id="fl-pass"
            type="text"
            value={passportCountry}
            onChange={(e) => setPassportCountry(e.target.value)}
            placeholder="For transit visa checks"
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div>
          <label htmlFor="fl-name" className="block text-[13px] font-medium text-navy mb-1.5">
            Lead Traveler Full Name *
          </label>
          <input
            id="fl-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div>
          <label htmlFor="fl-email" className="block text-[13px] font-medium text-navy mb-1.5">
            Email *
          </label>
          <input
            id="fl-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div>
          <label htmlFor="fl-phone" className="block text-[13px] font-medium text-navy mb-1.5">
            Phone *
          </label>
          <input
            id="fl-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div>
          <label htmlFor="fl-wa" className="block text-[13px] font-medium text-navy mb-1.5">
            Alternate Phone (Optional)
          </label>
          <input
            id="fl-wa"
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="fl-notes" className="block text-[13px] font-medium text-navy mb-1.5">
            Special Requests (Baggage, Direct Flights, Seating, Meal, Budget)
          </label>
          <textarea
            id="fl-notes"
            rows={3}
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            placeholder="Let our airline desk know any preferences..."
            className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 px-7 py-3.5 bg-navy text-paper text-[15px] font-medium rounded-[4px] hover:bg-navy-hover disabled:opacity-70 cursor-pointer"
      >
        {submitting ? <Spinner /> : <Plane className="w-4 h-4" />}
        <span>
          {submitting
            ? "Sending your flight request..."
            : "Submit Airline Booking Request"}
        </span>
      </button>
    </form>
  );
}
