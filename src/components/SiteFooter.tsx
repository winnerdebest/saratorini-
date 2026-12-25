import React from "react";
import Link from "next/link";
import { BrandMark } from "./BrandMark";
import { getAgencySettings } from "@/lib/settings";
import { buildMailtoUrl } from "@/lib/format";
import { Mail } from "lucide-react";

export async function SiteFooter() {
  const settings = await getAgencySettings();
  const contactEmailUrl = buildMailtoUrl(
    settings.supportEmail,
    "Santorini Passport & Travel Inquiry"
  );

  return (
    <footer className="mt-auto bg-navy text-paper border-t border-navy">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <BrandMark light />
          <p className="text-[14px] leading-relaxed text-paper/75 max-w-md">
            {settings.tagline}
          </p>
          <p className="text-[12.5px] text-paper/75 font-mono">
            {settings.officeHours}
          </p>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="font-serif text-[17px] text-paper">Agency Services</h3>
          <ul className="space-y-2 text-[14px] text-paper/75">
            <li>
              <Link href="/services/santorini-passport" className="hover:text-paper transition-colors">
                Santorini Passport
              </Link>
            </li>
            <li>
              <Link href="/services?category=passport" className="hover:text-paper transition-colors">
                Passport Applications &amp; Renewals
              </Link>
            </li>
            <li>
              <Link href="/services?category=visa" className="hover:text-paper transition-colors">
                International Travel Visas
              </Link>
            </li>
            <li>
              <Link href="/flights" className="hover:text-paper transition-colors">
                Flight Bookings
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h3 className="font-serif text-[17px] text-paper">Support</h3>
          <p className="text-[14px] text-paper/75 leading-relaxed">
            Have a question before starting your application or flight booking?
          </p>
          <div className="pt-1">
            <a
              href={contactEmailUrl}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-brass-light/80 text-paper text-[14px] font-medium rounded-[4px] hover:bg-paper/10 transition-colors"
            >
              <Mail className="w-4 h-4 text-brass-light shrink-0" />
              <span>Contact Us</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-paper/15 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-paper/75">
          <span>
            &copy; {new Date().getFullYear()} {settings.agencyName}. All files handled confidentially.
          </span>
          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-paper transition-colors">
              Client Sign In
            </Link>
            <Link href="/admin" className="hover:text-paper transition-colors">
              Officer Desk
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
