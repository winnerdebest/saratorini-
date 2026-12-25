"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  FileUp,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Plane,
} from "lucide-react";
import { StatusStamp } from "./StatusStamp";
import { Spinner } from "./Spinner";

interface RequirementDTO {
  id: string;
  title: string;
  description: string;
  isRequired: boolean;
  acceptedFormats: string;
}

interface ServiceDTO {
  id: string;
  slug: string;
  name: string;
  category: string;
  summary: string;
  turnaroundLabel: string;
  startingFeeNote: string;
  showPassportVisual: boolean;
  passportVisualPath: string | null;
  requirements: RequirementDTO[];
}

interface ApplicationWizardProps {
  services: ServiceDTO[];
  initialServiceSlug?: string;
  initialDestination?: string;
  initialUrgency?: string;
  canAddFlight?: boolean;
  user: {
    fullName: string;
    email: string;
    phone: string | null;
    whatsapp: string | null;
    nationality: string | null;
  };
}

const STEPS = [
  "Service & Priority",
  "Applicant Details",
  "Upload Documents",
  "Review & Submit",
];

export function ApplicationWizard({
  services,
  initialServiceSlug,
  initialDestination,
  initialUrgency,
  canAddFlight = true,
  user,
}: ApplicationWizardProps) {
  const router = useRouter();
  const initialService =
    services.find((s) => s.slug === initialServiceSlug) || services[0];

  const defaultUrgency =
    initialUrgency === "EXPRESS" || initialUrgency === "URGENT"
      ? initialUrgency
      : "STANDARD";

  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(initialService?.id || "");
  const [urgencyTier, setUrgencyTier] = useState<"STANDARD" | "EXPRESS" | "URGENT">(
    defaultUrgency
  );
  const [destinationCountry, setDestinationCountry] = useState(
    initialDestination || "International"
  );
  const [targetTravelDate, setTargetTravelDate] = useState("");

  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || "");
  const [whatsapp, setWhatsapp] = useState(user.whatsapp || user.phone || "");
  const [nationality, setNationality] = useState(user.nationality || "");
  const [passportNumber, setPassportNumber] = useState("");
  const [clientNotes, setClientNotes] = useState("");

  // Optional flight add-on bundled with passport application
  const [includeFlight, setIncludeFlight] = useState(false);
  const [flightTripType, setFlightTripType] = useState<"ROUND_TRIP" | "ONE_WAY">("ROUND_TRIP");
  const [flightOrigin, setFlightOrigin] = useState("");
  const [flightDestination, setFlightDestination] = useState("");
  const [flightDepartureDate, setFlightDepartureDate] = useState("");
  const [flightReturnDate, setFlightReturnDate] = useState("");
  const [flightCabinClass, setFlightCabinClass] = useState<
    "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST"
  >("ECONOMY");
  const [flightAdults, setFlightAdults] = useState(1);
  const [flightNotes, setFlightNotes] = useState("");

  const [reqFiles, setReqFiles] = useState<Record<string, File | null>>({});
  const [extraFiles, setExtraFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedService = useMemo(
    () => services.find((s) => s.id === serviceId) || services[0],
    [services, serviceId]
  );

  function goNext() {
    setError(null);
    if (step === 0 && !selectedService) {
      setError("Please select a consular service.");
      return;
    }
    if (step === 1) {
      if (!fullName.trim() || !email.trim() || !phone.trim() || !nationality.trim()) {
        setError("Please fill in your full legal name, email, phone, and nationality.");
        return;
      }
      if (includeFlight && (!flightOrigin.trim() || !flightDestination.trim() || !flightDepartureDate)) {
        setError("Please fill in your flight origin, destination, and departure date (or uncheck the flight option).");
        return;
      }
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setError(null);
    setStep((s) => Math.max(0, s - 1));
  }

  async function handleSubmit() {
    if (!selectedService) return;
    setError(null);
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("serviceId", selectedService.id);
      fd.append("urgencyTier", urgencyTier);
      fd.append("destinationCountry", destinationCountry);
      if (targetTravelDate) fd.append("targetTravelDate", targetTravelDate);
      fd.append("fullName", fullName);
      fd.append("email", email);
      fd.append("phone", phone);
      fd.append("whatsapp", whatsapp || phone);
      fd.append("nationality", nationality);
      if (passportNumber) fd.append("passportNumber", passportNumber);
      if (clientNotes) fd.append("clientNotes", clientNotes);

      if (includeFlight) {
        fd.append("includeFlight", "true");
        fd.append("flightTripType", flightTripType);
        fd.append("flightOrigin", flightOrigin);
        fd.append("flightDestination", flightDestination);
        fd.append("flightDepartureDate", flightDepartureDate);
        if (flightTripType === "ROUND_TRIP" && flightReturnDate) {
          fd.append("flightReturnDate", flightReturnDate);
        }
        fd.append("flightCabinClass", flightCabinClass);
        fd.append("flightAdults", String(flightAdults));
        if (flightNotes) fd.append("flightNotes", flightNotes);
      }

      for (const req of selectedService.requirements) {
        const file = reqFiles[req.id];
        if (file) {
          fd.append(`doc_${req.id}`, file);
        }
      }
      for (const ef of extraFiles) {
        fd.append("extraDocuments", ef);
      }

      const res = await fetch("/api/applications", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit your application.");
        return;
      }
      if (data.linkedFlight) {
        router.push("/portal?submitted=package");
      } else {
        router.push(`/portal/applications/${data.application.id}?submitted=1`);
      }
      router.refresh();
    } catch {
      setError("Network error submitting your application. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const uploadedCount =
    (selectedService?.requirements.filter((r) => Boolean(reqFiles[r.id])).length || 0) +
    extraFiles.length;

  return (
    <div className="space-y-8">
      {/* Stepper with animated progress bar */}
      <div className="space-y-4 border-b border-stone-line pb-6">
        <div className="h-1.5 w-full bg-paper-deep rounded-full overflow-hidden">
          <div
            className="h-full bg-navy rounded-full"
            style={{
              width: `${((step + 1) / STEPS.length) * 100}%`,
              transition: "width 280ms cubic-bezier(0.23, 1, 0.32, 1)",
            }}
          />
        </div>
        <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {STEPS.map((label, idx) => {
            const isCurrent = idx === step;
            const isComplete = idx < step;
            return (
              <li key={label} className="flex items-center gap-2.5">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center font-mono text-[12px] font-semibold border shrink-0 transition-colors ${
                    isComplete
                      ? "bg-verified text-paper border-verified"
                      : isCurrent
                      ? "bg-navy text-paper border-navy"
                      : "bg-surface text-ink-muted border-stone-line"
                  }`}
                >
                  {isComplete ? <Check className="w-3.5 h-3.5" /> : `0${idx + 1}`}
                </span>
                <span
                  className={`text-[13.5px] leading-tight ${
                    isCurrent ? "font-semibold text-navy" : "text-ink-muted"
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {error && (
        <div
          role="alert"
          className="animate-notice-in flex items-start gap-2.5 p-4 rounded-[4px] border border-burgundy/40 bg-burgundy-soft text-burgundy text-[14px]"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: SERVICE & PRIORITY */}
      {step === 0 && (
        <div key="wiz-step-0" className="space-y-7 animate-panel-in">
          <div className="space-y-3">
            <h2 className="font-serif text-[25px] text-navy">
              What are you applying for?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((s) => {
                const active = s.id === serviceId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setServiceId(s.id)}
                    className={`text-left p-5 rounded-[6px] border transition-colors cursor-pointer ${
                      active
                        ? "border-navy bg-surface ring-1 ring-navy"
                        : "border-stone-line bg-surface hover:border-brass"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-serif text-[20px] text-navy leading-snug">
                        {s.name}
                      </span>
                      {s.showPassportVisual && (
                        <StatusStamp label="FEATURED" tone="brass" />
                      )}
                    </div>
                    <p className="text-[13.5px] text-ink-muted mt-1.5 leading-relaxed">
                      {s.summary}
                    </p>
                    <p className="text-[12.5px] font-mono text-navy/80 mt-3 tabular-nums">
                      {s.turnaroundLabel} · {s.startingFeeNote}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedService?.showPassportVisual && selectedService.passportVisualPath && (
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 bg-paper-deep border border-stone-line rounded-[6px]">
              <img
                src={selectedService.passportVisualPath}
                alt="Santorini Passport cover"
                className="w-full sm:w-44 h-32 object-cover rounded-[4px] border border-stone-line shrink-0"
              />
              <div className="space-y-1">
                <StatusStamp label="SANTORINI PASSPORT" tone="burgundy" />
                <p className="font-serif text-[20px] text-navy pt-1">
                  Santorini Passport Dossier Selected
                </p>
                <p className="text-[13.5px] text-ink-muted leading-relaxed">
                  After submission, our consular officer verifies your portrait
                  and identity papers, posts your official invoice, and updates
                  your private dossier upon approval.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div>
              <label htmlFor="app-urgency" className="block text-[13px] font-medium text-navy mb-1.5">
                Handling Priority
              </label>
              <select
                id="app-urgency"
                value={urgencyTier}
                onChange={(e) =>
                  setUrgencyTier(e.target.value as "STANDARD" | "EXPRESS" | "URGENT")
                }
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
              >
                <option value="STANDARD">Standard Consular Queue</option>
                <option value="EXPRESS">Express Priority Handling</option>
                <option value="URGENT">Urgent Emergency Desk</option>
              </select>
            </div>

            <div>
              <label htmlFor="app-dest" className="block text-[13px] font-medium text-navy mb-1.5">
                Destination / Region
              </label>
              <input
                id="app-dest"
                type="text"
                value={destinationCountry}
                onChange={(e) => setDestinationCountry(e.target.value)}
                placeholder="International or specific country"
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
              />
            </div>

            <div>
              <label htmlFor="app-date" className="block text-[13px] font-medium text-navy mb-1.5">
                Target Travel Date (Optional)
              </label>
              <input
                id="app-date"
                type="date"
                value={targetTravelDate}
                onChange={(e) => setTargetTravelDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: APPLICANT DETAILS */}
      {step === 1 && (
        <div key="wiz-step-1" className="space-y-6 animate-panel-in">
          <div className="space-y-1">
            <h2 className="font-serif text-[25px] text-navy">
              Your Personal Details
            </h2>
            <p className="text-[14px] text-ink-muted">
              We pre-filled this from your account. Please make sure everything matches your ID.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="ap-name" className="block text-[13px] font-medium text-navy mb-1.5">
                Full Legal Name *
              </label>
              <input
                id="ap-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
              />
            </div>

            <div>
              <label htmlFor="ap-email" className="block text-[13px] font-medium text-navy mb-1.5">
                Email Address *
              </label>
              <input
                id="ap-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
              />
            </div>

            <div>
              <label htmlFor="ap-nat" className="block text-[13px] font-medium text-navy mb-1.5">
                Current Nationality *
              </label>
              <input
                id="ap-nat"
                type="text"
                required
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
                placeholder="e.g., United Kingdom, Nigeria, USA"
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
              />
            </div>

            <div>
              <label htmlFor="ap-phone" className="block text-[13px] font-medium text-navy mb-1.5">
                Phone Number *
              </label>
              <input
                id="ap-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
              />
            </div>

            <div>
              <label htmlFor="ap-wa" className="block text-[13px] font-medium text-navy mb-1.5">
                Alternate Phone (Optional)
              </label>
              <input
                id="ap-wa"
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ap-pass" className="block text-[13px] font-medium text-navy mb-1.5">
                Existing Passport / National ID Number (Optional)
              </label>
              <input
                id="ap-pass"
                type="text"
                value={passportNumber}
                onChange={(e) => setPassportNumber(e.target.value)}
                placeholder="Leave blank if applying for a first-time passport"
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[15px] text-navy font-mono"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ap-notes" className="block text-[13px] font-medium text-navy mb-1.5">
                Notes for the Consular Officer (Optional)
              </label>
              <textarea
                id="ap-notes"
                rows={3}
                value={clientNotes}
                onChange={(e) => setClientNotes(e.target.value)}
                placeholder="Share any travel deadlines, family co-applicants, or special circumstances..."
                className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
              />
            </div>
          </div>

          {/* Optional Flight Add-On (only when client does not already have an active flight) */}
          {canAddFlight && (
          <div className="p-5 bg-paper border border-stone-line rounded-[6px] space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={includeFlight}
                onChange={(e) => {
                  const next = e.target.checked;
                  setIncludeFlight(next);
                  if (next && !flightDepartureDate && targetTravelDate) {
                    setFlightDepartureDate(targetTravelDate);
                  }
                }}
                className="w-4 h-4 accent-navy mt-1"
              />
              <div>
                <span className="inline-flex items-center gap-1.5 text-[15px] font-medium text-navy">
                  <Plane className="w-4 h-4 text-brass" />
                  Also request an international flight booking with this application
                </span>
                <p className="text-[13.5px] text-ink-muted mt-0.5">
                  We will review both together and show one combined total invoice in your portal.
                </p>
              </div>
            </label>

            {includeFlight && (
              <div className="animate-panel-in grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-stone-subtle">
                <div>
                  <label className="block text-[12.5px] font-medium text-navy mb-1">
                    Flying from *
                  </label>
                  <input
                    type="text"
                    required={includeFlight}
                    value={flightOrigin}
                    onChange={(e) => setFlightOrigin(e.target.value)}
                    placeholder="e.g., Lagos (LOS) or London (LHR)"
                    className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-navy mb-1">
                    Flying to *
                  </label>
                  <input
                    type="text"
                    required={includeFlight}
                    value={flightDestination}
                    onChange={(e) => setFlightDestination(e.target.value)}
                    placeholder="e.g., Athens (ATH) / Santorini (JTR)"
                    className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
                  />
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-navy mb-1">
                    Trip type
                  </label>
                  <select
                    value={flightTripType}
                    onChange={(e) =>
                      setFlightTripType(e.target.value as "ROUND_TRIP" | "ONE_WAY")
                    }
                    className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
                  >
                    <option value="ROUND_TRIP">Round-Trip</option>
                    <option value="ONE_WAY">One-Way</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-navy mb-1">
                    Cabin &amp; passengers
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={flightCabinClass}
                      onChange={(e) =>
                        setFlightCabinClass(
                          e.target.value as "ECONOMY" | "PREMIUM_ECONOMY" | "BUSINESS" | "FIRST"
                        )
                      }
                      className="px-2.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[13.5px] text-navy"
                    >
                      <option value="ECONOMY">Economy</option>
                      <option value="PREMIUM_ECONOMY">Premium</option>
                      <option value="BUSINESS">Business</option>
                      <option value="FIRST">First</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={flightAdults}
                      onChange={(e) => setFlightAdults(Number(e.target.value) || 1)}
                      aria-label="Number of passengers"
                      className="px-3 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14px] text-navy tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[12.5px] font-medium text-navy mb-1">
                    Departure date *
                  </label>
                  <input
                    type="date"
                    required={includeFlight}
                    value={flightDepartureDate}
                    onChange={(e) => setFlightDepartureDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
                  />
                </div>
                {flightTripType === "ROUND_TRIP" && (
                  <div>
                    <label className="block text-[12.5px] font-medium text-navy mb-1">
                      Return date
                    </label>
                    <input
                      type="date"
                      value={flightReturnDate}
                      onChange={(e) => setFlightReturnDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14.5px] text-navy"
                    />
                  </div>
                )}
                <div className="sm:col-span-2">
                  <label className="block text-[12.5px] font-medium text-navy mb-1">
                    Flight preferences (Optional)
                  </label>
                  <input
                    type="text"
                    value={flightNotes}
                    onChange={(e) => setFlightNotes(e.target.value)}
                    placeholder="Preferred airline, direct flights, seat or baggage requests"
                    className="w-full px-3.5 py-2.5 bg-surface border border-stone-line rounded-[4px] text-[14px] text-navy"
                  />
                </div>
              </div>
            )}
          </div>
          )}
        </div>
      )}

      {/* STEP 3: DOCUMENT UPLOADS */}
      {step === 2 && selectedService && (
        <div key="wiz-step-2" className="space-y-6 animate-panel-in">
          <div className="space-y-1">
            <h2 className="font-serif text-[25px] text-navy">
              Attach Supporting Documents
            </h2>
            <p className="text-[14px] text-ink-muted">
              Accepted formats: PDF, JPG, PNG, or WEBP (up to 10 MB per file).
              If you are still gathering a document, you may submit now and
              upload it later inside your private dossier.
            </p>
          </div>

          <div className="space-y-4">
            {selectedService.requirements.map((req) => {
              const chosen = reqFiles[req.id];
              return (
                <div
                  key={req.id}
                  className="p-5 bg-surface border border-stone-line rounded-[6px] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 max-w-xl">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-[15px] text-navy">
                        {req.title}
                      </span>
                      <span
                        className={`text-[11px] font-mono px-2 py-0.5 rounded-[3px] border ${
                          req.isRequired
                            ? "border-burgundy/40 text-burgundy bg-burgundy-soft"
                            : "border-stone-line text-ink-muted bg-paper"
                        }`}
                      >
                        {req.isRequired ? "Recommended Required" : "Optional"}
                      </span>
                    </div>
                    <p className="text-[13.5px] text-ink-muted">
                      {req.description}
                    </p>
                    {chosen && (
                      <p className="text-[13px] font-mono text-verified pt-1">
                        Attached: {chosen.name} ({Math.round(chosen.size / 1024)} KB)
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    <label
                      htmlFor={`file-${req.id}`}
                      className="inline-flex items-center gap-2 px-4 py-2 text-[13.5px] font-medium border border-navy text-navy rounded-[4px] hover:bg-navy hover:text-paper transition-colors cursor-pointer"
                    >
                      <FileUp className="w-4 h-4" />
                      <span>{chosen ? "Replace File" : "Choose File"}</span>
                    </label>
                    <input
                      id={`file-${req.id}`}
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null;
                        setReqFiles((prev) => ({ ...prev, [req.id]: f }));
                      }}
                      className="sr-only"
                    />
                  </div>
                </div>
              );
            })}

            <div className="p-5 bg-paper-deep border border-dashed border-stone-line rounded-[6px] space-y-2">
              <label
                htmlFor="extra-docs"
                className="block text-[14px] font-medium text-navy"
              >
                Additional Supporting Files (Optional)
              </label>
              <input
                id="extra-docs"
                type="file"
                multiple
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  setExtraFiles(Array.from(e.target.files || []))
                }
                className="text-[13.5px] text-ink-muted file:mr-3 file:py-1.5 file:px-3 file:rounded-[4px] file:border file:border-brass file:bg-surface file:text-navy file:text-[13px] file:font-medium file:cursor-pointer"
              />
              {extraFiles.length > 0 && (
                <p className="text-[12.5px] font-mono text-verified">
                  {extraFiles.length} additional file(s) selected
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: REVIEW & SUBMIT */}
      {step === 3 && selectedService && (
        <div key="wiz-step-3" className="space-y-6 animate-panel-in">
          <div className="space-y-1">
            <h2 className="font-serif text-[25px] text-navy">
              Review &amp; Submit Your Application
            </h2>
            <p className="text-[14px] text-ink-muted">
              You do not pay anything right now. Our team checks your documents first and sends your invoice once everything looks good.
            </p>
          </div>

          <div className="bg-surface border border-stone-line rounded-[6px] overflow-hidden">
            <div className="h-1.5 bg-burgundy" />
            <dl className="divide-y divide-stone-subtle text-[14.5px]">
              <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-ink-muted">Selected Service</dt>
                <dd className="sm:col-span-2 font-medium text-navy">
                  {selectedService.name} ({urgencyTier})
                </dd>
              </div>
              <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-ink-muted">Applicant</dt>
                <dd className="sm:col-span-2 font-medium text-navy">
                  {fullName} · {nationality}
                </dd>
              </div>
              <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-ink-muted">Contact Details</dt>
                <dd className="sm:col-span-2 text-navy">
                  {email} · {phone}
                </dd>
              </div>
              <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-ink-muted">Region / Target Travel</dt>
                <dd className="sm:col-span-2 text-navy">
                  {destinationCountry || "International"}
                  {targetTravelDate ? ` · Departing ${targetTravelDate}` : ""}
                </dd>
              </div>
              <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <dt className="text-ink-muted">Attached Documents</dt>
                <dd className="sm:col-span-2 font-mono text-[13.5px] text-verified">
                  {uploadedCount} file{uploadedCount === 1 ? "" : "s"} attached
                </dd>
              </div>
              {includeFlight && (
                <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-2 bg-paper">
                  <dt className="text-ink-muted">Bundled Flight Request</dt>
                  <dd className="sm:col-span-2 font-medium text-navy">
                    {flightOrigin} &rarr; {flightDestination} ({flightTripType.replace("_", " ")} ·{" "}
                    {flightCabinClass.replace("_", " ")} · {flightAdults} pax · Departs {flightDepartureDate})
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-[4px] bg-verified-soft border border-verified/30 text-[13.5px] text-verified">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
            <span>
              Your dossier is linked privately to your account. Sign back in
              anytime to check verification status, view your invoice, and see
              your official approval once cleared.
            </span>
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="pt-6 border-t border-stone-line flex items-center justify-between gap-4">
        {step > 0 ? (
          <button
            type="button"
            onClick={goBack}
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-stone-line bg-surface text-navy text-[14.5px] font-medium rounded-[4px] hover:border-navy transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
        ) : (
          <span />
        )}

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-2 px-6 py-3 bg-navy text-paper text-[14.5px] font-medium rounded-[4px] hover:bg-navy-hover transition-colors cursor-pointer"
          >
            <span>Continue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="inline-flex items-center gap-2 px-7 py-3 bg-navy text-paper text-[15px] font-medium rounded-[4px] hover:bg-navy-hover disabled:opacity-70 cursor-pointer"
          >
            {submitting && <Spinner />}
            <span>
              {submitting
                ? uploadedCount > 0
                  ? "Uploading documents & submitting..."
                  : "Submitting your application..."
                : "Submit Application for Review"}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
