import { prisma } from "./prisma";
import { AgencySetting } from "@prisma/client";

export const DEFAULT_AGENCY_SETTING: Omit<AgencySetting, "updatedAt"> = {
  id: "default",
  agencyName: "Santorini Passport & Travel Agency",
  tagline:
    "Helping travelers get Santorini & international passports, visas, and flights booked without the stress.",
  whatsappNumber: "+15550192834",
  supportEmail: "SantoriniExpressAssist@gmail.com",
  supportPhone: "+1 (555) 019-2834",
  officeHours: "Mon–Sat · 08:30–19:00 UTC",
  defaultInvoiceNote:
    "No payment is collected at submission. Once our consular desk reviews your file, your itemized invoice and payment instructions appear inside your portal.",
};

export async function getAgencySettings() {
  try {
    const setting = await prisma.agencySetting.findUnique({
      where: { id: "default" },
    });
    if (!setting) {
      return DEFAULT_AGENCY_SETTING;
    }
    return {
      ...setting,
      supportEmail:
        setting.supportEmail.trim() || DEFAULT_AGENCY_SETTING.supportEmail,
    };
  } catch {
    return DEFAULT_AGENCY_SETTING;
  }
}
