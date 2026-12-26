import { existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role, ServiceCategory, ApplicationStatus, UrgencyTier, FlightStatus, TripType, CabinClass } from "@prisma/client";
import bcrypt from "bcryptjs";

if (!process.env.DATABASE_URL && existsSync(".env")) {
  process.loadEnvFile?.(".env");
}

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // 1. Agency Settings
  await prisma.agencySetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      agencyName: "Santorini Consular & Travel",
      tagline:
        "Passports, international visas, and private airline coordination—handled with quiet precision.",
      whatsappNumber: "+15550192834",
      supportEmail: "SantoriniExpressAssist@gmail.com",
      supportPhone: "+1 (555) 019-2834",
      officeHours: "Mon–Sat · 08:30–19:00 UTC",
      defaultInvoiceNote:
        "No payment is collected at submission. Once our consular desk reviews your file, your itemized invoice and payment instructions appear inside your portal.",
    },
  });

  // 2. Seed Admin Account
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@santoriniconsular.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "SantoriniAdmin2026!";
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: Role.ADMIN },
    create: {
      email: adminEmail,
      passwordHash: adminHash,
      role: Role.ADMIN,
      fullName: "Santorini Desk Officer",
      phone: "+1 (555) 019-2834",
      whatsapp: "+15550192834",
      nationality: "International Desk",
    },
  });

  // 3. Seed Services + Requirements
  const servicesData = [
    {
      slug: "santorini-passport",
      name: "Santorini Passport Application",
      category: ServiceCategory.PASSPORT,
      summary:
        "Full end-to-end dossier preparation, biometric photo check, consular verification, and issuance tracking for Santorini Passport applicants.",
      description:
        "Our flagship consular desk service for new and renewing Santorini Passport applicants worldwide. A dedicated desk officer reviews every supporting record for compliance before issuing your official invoice and lodging your dossier.",
      turnaroundLabel: "5–10 Business Days",
      startingFeeNote: "Itemized invoice after review",
      showPassportVisual: true,
      passportVisualPath: "/images/santorini-passport.jpg",
      isFeatured: true,
      sortOrder: 1,
      requirements: [
        {
          title: "Passport Portrait Photograph",
          description:
            "Recent full-color portrait on a plain light background, neutral expression, clear visibility of shoulders and face.",
          isRequired: true,
          acceptedFormats: "JPG, PNG",
          sortOrder: 1,
        },
        {
          title: "Primary Government Photo ID",
          description:
            "Clear scan or photograph of your current national ID card, driver's license, or existing passport bio-data page.",
          isRequired: true,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 2,
        },
        {
          title: "Birth Certificate or Citizenship Record",
          description:
            "Official civil registry birth certificate or proof of eligibility documentation.",
          isRequired: true,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 3,
        },
        {
          title: "Proof of Current Residential Address",
          description:
            "Utility bill, bank statement, or official lease dated within the last 90 days for secure passport dispatch.",
          isRequired: false,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 4,
        },
      ],
    },
    {
      slug: "international-passport-renewal",
      name: "International Passport Renewal",
      category: ServiceCategory.PASSPORT,
      summary:
        "Guided renewal and embassy submission support for expiring or full international travel passports.",
      description:
        "Avoid clerical delays and rejected forms. Upload your expiring passport bio-page and supporting documents; our team verifies eligibility, prepares embassy paperwork, and coordinates renewal handling.",
      turnaroundLabel: "7–14 Business Days",
      startingFeeNote: "Quoted upon review",
      showPassportVisual: false,
      passportVisualPath: null,
      isFeatured: true,
      sortOrder: 2,
      requirements: [
        {
          title: "Current Passport Bio-Data Page",
          description: "High-resolution scan showing photo, passport number, issue date, and expiration date.",
          isRequired: true,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 1,
        },
        {
          title: "Digital Passport Photograph",
          description: "Compliant studio-style portrait taken within the past 6 months.",
          isRequired: true,
          acceptedFormats: "JPG, PNG",
          sortOrder: 2,
        },
        {
          title: "Supporting Travel Itinerary (Optional)",
          description: "Flight reservation or travel confirmation if requesting expedited handling.",
          isRequired: false,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 3,
        },
      ],
    },
    {
      slug: "expedited-passport-replacement",
      name: "Urgent & Lost Passport Replacement",
      category: ServiceCategory.PASSPORT,
      summary:
        "Priority desk assistance for lost, stolen, or damaged passports with tight international departure dates.",
      description:
        "When travel is imminent and your passport is missing or damaged, our emergency desk compiles replacement documentation, affidavits, and expedited appointment scheduling.",
      turnaroundLabel: "2–5 Business Days",
      startingFeeNote: "Priority fee disclosed in invoice",
      showPassportVisual: false,
      passportVisualPath: null,
      isFeatured: false,
      sortOrder: 3,
      requirements: [
        {
          title: "Secondary Government Identification",
          description: "National ID, driver's license, or copy of previous passport if available.",
          isRequired: true,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 1,
        },
        {
          title: "Police Report or Loss Declaration",
          description: "Official incident report (for stolen passports) or signed damage/loss statement.",
          isRequired: false,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 2,
        },
        {
          title: "Urgent Travel Confirmation",
          description: "Confirmed flight ticket or employer travel letter showing departure date.",
          isRequired: true,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 3,
        },
      ],
    },
    {
      slug: "international-visa-filing",
      name: "International Embassy Visa Filing",
      category: ServiceCategory.VISA,
      summary:
        "Tourist, business, conference, and student visa coordination across major international embassies and consulates.",
      description:
        "Tell us your nationality, destination country, and departure window. We verify embassy requirements, audit invitation letters and financial proofs, prepare forms, and coordinate biometrics appointments.",
      turnaroundLabel: "5–15 Business Days",
      startingFeeNote: "Embassy + agency fees itemized",
      showPassportVisual: false,
      passportVisualPath: null,
      isFeatured: true,
      sortOrder: 4,
      requirements: [
        {
          title: "Valid Passport Scan",
          description: "Passport valid for at least 6 months beyond your planned return date.",
          isRequired: true,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 1,
        },
        {
          title: "Invitation Letter or Hotel & Trip Plan",
          description: "Business invitation, university admission letter, or draft travel accommodation details.",
          isRequired: false,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 2,
        },
        {
          title: "Bank Statement / Proof of Means",
          description: "Recent 3-month statement or sponsor letter if required by the destination embassy.",
          isRequired: false,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 3,
        },
      ],
    },
    {
      slug: "consular-priority-concierge",
      name: "VIP Consular & Multi-Country Desk",
      category: ServiceCategory.CONCIERGE,
      summary:
        "White-glove coordination for families, executives, and multi-jurisdiction passport, visa, and flight itineraries.",
      description:
        "Dedicated senior officer managing simultaneous passport filings, embassy visa clearances, and matching international airline reservations under a single private dossier.",
      turnaroundLabel: "Custom Priority Desk",
      startingFeeNote: "Bespoke retainer & invoice",
      showPassportVisual: false,
      passportVisualPath: null,
      isFeatured: false,
      sortOrder: 5,
      requirements: [
        {
          title: "Primary Applicant Passport / ID",
          description: "Bio-data page of the lead traveler (additional family passports can be added after consultation).",
          isRequired: true,
          acceptedFormats: "PDF, JPG, PNG",
          sortOrder: 1,
        },
      ],
    },
  ];

  for (const s of servicesData) {
    const { requirements, ...serviceFields } = s;
    const existing = await prisma.service.findUnique({ where: { slug: s.slug } });
    if (!existing) {
      await prisma.service.create({
        data: {
          ...serviceFields,
          requirements: {
            create: requirements,
          },
        },
      });
    }
  }

  // 4. Optional Demo Client (only seeded when SEED_DEMO_CLIENT=true)
  if (process.env.SEED_DEMO_CLIENT === "true") {
  const demoEmail = "elena.vance@example.com";
  const demoHash = await bcrypt.hash("ClientPass2026!", 12);
  const demoUser = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      email: demoEmail,
      passwordHash: demoHash,
      role: Role.CLIENT,
      fullName: "Elena Vance",
      phone: "+44 20 7946 0912",
      whatsapp: "+442079460912",
      nationality: "United Kingdom",
    },
  });

  const santoriniService = await prisma.service.findUnique({
    where: { slug: "santorini-passport" },
  });

  if (santoriniService) {
    const existingApp = await prisma.application.findUnique({
      where: { trackingCode: "SNT-PAS-4091" },
    });
    if (!existingApp) {
      await prisma.application.create({
        data: {
          trackingCode: "SNT-PAS-4091",
          userId: demoUser.id,
          serviceId: santoriniService.id,
          status: ApplicationStatus.APPROVED,
          fullName: demoUser.fullName,
          email: demoUser.email,
          phone: demoUser.phone || "+44 20 7946 0912",
          whatsapp: demoUser.whatsapp,
          nationality: "United Kingdom",
          destinationCountry: "International",
          targetTravelDate: new Date("2027-02-14T00:00:00Z"),
          urgencyTier: UrgencyTier.EXPRESS,
          clientNotes: "Requesting express review ahead of February business travel.",
          publicStatusNote:
            "Your Santorini Passport dossier passed consular compliance review and has been formally approved.",
          invoiceReference: "INV-SNT-2026-4091",
          invoiceAmount: "650.00",
          invoiceCurrency: "USD",
          paymentInstructions:
            "Wire / Bank Transfer to Santorini Consular Escrow · Reference INV-SNT-2026-4091 (Confirmed Paid).",
          approvalNotes:
            "Approved for booklet issuance. Courier dispatch tracking will be posted here within 48 hours, or you may arrange private desk collection.",
          approvedAt: new Date(),
          internalNotes: "Demo approved Santorini Passport record seeded for quick walkthrough.",
        },
      });
    }
  }

  const existingFlight = await prisma.flightBooking.findUnique({
    where: { trackingCode: "SNT-FLT-8104" },
  });
  if (!existingFlight) {
    const linkedApp = await prisma.application.findUnique({
      where: { trackingCode: "SNT-PAS-4091" },
      select: { id: true },
    });
    await prisma.flightBooking.create({
      data: {
        trackingCode: "SNT-FLT-8104",
        userId: demoUser.id,
        applicationId: linkedApp?.id ?? null,
        status: FlightStatus.APPROVED,
        tripType: TripType.ROUND_TRIP,
        origin: "London Heathrow (LHR)",
        destination: "Athens (ATH) / Santorini (JTR)",
        departureDate: new Date("2027-02-14T00:00:00Z"),
        returnDate: new Date("2027-02-22T00:00:00Z"),
        isFlexibleDates: true,
        adults: 1,
        children: 0,
        infants: 0,
        cabinClass: CabinClass.BUSINESS,
        preferredAirline: "British Airways or Aegean Airlines",
        specialRequests: "Window seat preferred, priority lounge access.",
        fullName: demoUser.fullName,
        email: demoUser.email,
        phone: demoUser.phone || "+44 20 7946 0912",
        whatsapp: demoUser.whatsapp,
        passportCountry: "United Kingdom",
        publicStatusNote:
          "Your Business Class itinerary has been approved and held alongside your Santorini Passport.",
        proposedItinerary:
          "Outbound (Feb 14): BA632 LHR 09:25 -> ATH 15:05 · Connecting A3356 ATH 17:10 -> JTR 18:00\nReturn (Feb 22): A3353 JTR 11:20 -> ATH 12:10 · BA633 ATH 16:05 -> LHR 18:10\nIncludes 2x 32kg checked baggage + lounge access.",
        approvalNotes:
          "Flight seats reserved and approved for ticketing upon settlement of your combined Santorini invoice.",
        approvedAt: new Date(),
        invoiceReference: "INV-FLT-2026-8104",
        invoiceAmount: "1,180.00",
        invoiceCurrency: "USD",
        paymentInstructions:
          "Send payment via wire transfer quoting your combined package reference to release both your passport dispatch and e-ticket.",
        internalNotes: "Demo flight quote seeded for walkthrough.",
      },
    });
  }

  await prisma.billingPackage.upsert({
    where: { userId: demoUser.id },
    update: {},
    create: {
      packageCode: "SNT-PKG-4091",
      userId: demoUser.id,
      currency: "USD",
      approvalSummary:
        "Congratulations! Both your flight and Santorini Passport have been approved. Your combined total below covers your confirmed flight ticket and your passport, which will be delivered directly to you once payment is confirmed.",
      paymentInstructions:
        "Settle your single combined total via wire transfer quoting reference SNT-PKG-4091, then click Contact Us below to confirm receipt.",
    },
  });

  console.log(`Demo client login: ${demoEmail} / ClientPass2026!`);
  }

  console.log("Seed completed successfully.");
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
