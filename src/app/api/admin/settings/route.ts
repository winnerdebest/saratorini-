import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_AGENCY_SETTING } from "@/lib/settings";
import { Role } from "@prisma/client";

export async function PATCH(req: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const supportEmail =
      String(body.supportEmail || "").trim() ||
      DEFAULT_AGENCY_SETTING.supportEmail;
    const updated = await prisma.agencySetting.upsert({
      where: { id: "default" },
      update: {
        agencyName: String(body.agencyName || "Santorini Consular & Travel").trim(),
        tagline: String(body.tagline || "").trim(),
        whatsappNumber: String(body.whatsappNumber || "").trim(),
        supportEmail,
        supportPhone: String(body.supportPhone || "").trim(),
        officeHours: String(body.officeHours || "").trim(),
        defaultInvoiceNote: String(body.defaultInvoiceNote || "").trim(),
      },
      create: {
        id: "default",
        agencyName: String(body.agencyName || "Santorini Consular & Travel").trim(),
        tagline: String(body.tagline || "").trim(),
        whatsappNumber: String(body.whatsappNumber || "").trim(),
        supportEmail,
        supportPhone: String(body.supportPhone || "").trim(),
        officeHours: String(body.officeHours || "").trim(),
        defaultInvoiceNote: String(body.defaultInvoiceNote || "").trim(),
      },
    });
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: "Could not save settings." }, { status: 400 });
  }
}
