import type { ApplicationStatus, DocumentStatus, FlightStatus } from "@prisma/client";

export function generateTrackingCode(
  prefix: "SNT-PAS" | "SNT-FLT" | "SNT-PKG"
): string {
  const randomBytes = new Uint8Array(3);
  globalThis.crypto.getRandomValues(randomBytes);
  const num = 1000 + (((randomBytes[0] << 8) | randomBytes[1]) % 9000);
  const suffix = randomBytes[2].toString(16).padStart(2, "0").toUpperCase();
  return `${prefix}-${num}${suffix}`;
}

export function parseMoneyAmount(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^0-9.-]/g, "");
  if (!cleaned) return null;
  const val = Number.parseFloat(cleaned);
  return Number.isFinite(val) && val >= 0 ? val : null;
}

export function formatMoneyAmount(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "Not specified";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "Not specified";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildMailtoUrl(
  email: string,
  subject?: string,
  body?: string
): string {
  const params = new URLSearchParams();
  if (subject) params.set("subject", subject);
  if (body) params.set("body", body);
  const query = params.toString();
  return `mailto:${email}${query ? `?${query}` : ""}`;
}

export function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "SC"
  );
}

export type StampTone = "navy" | "burgundy" | "brass" | "verified" | "muted";

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; stamp: string; tone: StampTone; step: number }
> = {
  SUBMITTED: { label: "Submitted", stamp: "RECEIVED", tone: "navy", step: 1 },
  UNDER_REVIEW: { label: "Under Review", stamp: "UNDER REVIEW", tone: "navy", step: 2 },
  ACTION_REQUIRED: { label: "Action Required", stamp: "ACTION REQUIRED", tone: "burgundy", step: 2 },
  DOCS_VERIFIED: { label: "Documents Verified", stamp: "DOCS VERIFIED", tone: "verified", step: 3 },
  INVOICE_SENT: { label: "Invoice Issued", stamp: "INVOICE ISSUED", tone: "brass", step: 3 },
  PAYMENT_CONFIRMED: { label: "Payment Confirmed", stamp: "PAID", tone: "verified", step: 4 },
  APPROVED: { label: "Approved", stamp: "APPROVED", tone: "verified", step: 4 },
  PROCESSING: { label: "In Processing", stamp: "IN PROCESSING", tone: "navy", step: 4 },
  READY_FOR_DELIVERY: { label: "Ready for Delivery", stamp: "READY", tone: "verified", step: 5 },
  COMPLETED: { label: "Completed", stamp: "COMPLETED", tone: "verified", step: 5 },
  CANCELLED: { label: "Cancelled", stamp: "CANCELLED", tone: "muted", step: 0 },
};

export const FLIGHT_STATUS_META: Record<
  FlightStatus,
  { label: string; stamp: string; tone: StampTone; step: number }
> = {
  SUBMITTED: { label: "Request Received", stamp: "RECEIVED", tone: "navy", step: 1 },
  SEARCHING_FARES: { label: "Sourcing Fares", stamp: "SOURCING FARES", tone: "navy", step: 2 },
  QUOTE_AND_INVOICE_SENT: { label: "Quote & Invoice Ready", stamp: "QUOTE & INVOICE", tone: "brass", step: 3 },
  PAYMENT_CONFIRMED: { label: "Payment Confirmed", stamp: "PAID", tone: "verified", step: 4 },
  APPROVED: { label: "Booking Approved", stamp: "APPROVED", tone: "verified", step: 4 },
  TICKETED: { label: "Ticket Issued", stamp: "TICKETED", tone: "verified", step: 5 },
  COMPLETED: { label: "Completed", stamp: "COMPLETED", tone: "verified", step: 5 },
  CANCELLED: { label: "Cancelled", stamp: "CANCELLED", tone: "muted", step: 0 },
};

export const DOCUMENT_STATUS_META: Record<
  DocumentStatus,
  { label: string; stamp: string; tone: StampTone }
> = {
  PENDING: { label: "Awaiting Verification", stamp: "PENDING", tone: "navy" },
  VERIFIED: { label: "Verified by Officer", stamp: "VERIFIED", tone: "verified" },
  REUPLOAD_REQUIRED: { label: "Re-upload Needed", stamp: "REUPLOAD NEEDED", tone: "burgundy" },
};
