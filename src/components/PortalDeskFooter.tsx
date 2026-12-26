import React from "react";
import { Clock, Mail, Phone, ShieldCheck } from "lucide-react";
import { buildMailtoUrl } from "@/lib/format";

interface PortalDeskFooterProps {
  agencyName: string;
  officeHours: string;
  supportEmail: string;
  supportPhone: string;
  subject?: string;
}

export function PortalDeskFooter({
  agencyName,
  officeHours,
  supportEmail,
  supportPhone,
  subject = "Client Portal Assistance",
}: PortalDeskFooterProps) {
  const emailHref = buildMailtoUrl(
    supportEmail,
    subject,
    "Hello Santorini Consular Desk,\n\nI need assistance with my client portal file."
  );
  const telHref = `tel:${supportPhone.replace(/[^+\d]/g, "")}`;

  return (
    <footer className="border-t border-stone-line bg-paper-deep/55 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-[13.5px] text-ink-muted">
        <div className="flex items-start sm:items-center gap-2.5 text-navy">
          <ShieldCheck className="w-4 h-4 text-brass shrink-0 mt-0.5 sm:mt-0" />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium">{agencyName} Private Desk</span>
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <Clock className="w-3.5 h-3.5 text-brass/90 shrink-0" />
              <span>{officeHours}</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            href={emailHref}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-navy hover:text-burgundy transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-brass shrink-0" />
            <span>{supportEmail}</span>
          </a>
          <a
            href={telHref}
            className="inline-flex items-center gap-1.5 min-h-[36px] text-navy hover:text-burgundy transition-colors tabular-nums"
          >
            <Phone className="w-3.5 h-3.5 text-brass shrink-0" />
            <span>{supportPhone}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
