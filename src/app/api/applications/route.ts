import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateTrackingCode } from "@/lib/format";
import { getActiveClientSlots } from "@/lib/limits";
import {
  ALLOWED_DOC_MIMES,
  MAX_DOC_BYTES,
  saveUploadedFile,
} from "@/lib/storage";
import { CabinClass, TripType, UrgencyTier } from "@prisma/client";

export async function POST(req: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const { activeApplication, activeFlight } = await getActiveClientSlots(
      currentUser.id
    );
    if (activeApplication) {
      return NextResponse.json(
        {
          error: `You already have an active application (${activeApplication.trackingCode}). You can only submit a new passport or visa application once our team clears your current one.`,
        },
        { status: 409 }
      );
    }

    const formData = await req.formData();
    const serviceId = String(formData.get("serviceId") || "").trim();
    const fullName = String(formData.get("fullName") || currentUser.fullName).trim();
    const email = String(formData.get("email") || currentUser.email).trim().toLowerCase();
    const phone = String(formData.get("phone") || currentUser.phone || "").trim();
    const whatsapp = String(formData.get("whatsapp") || currentUser.whatsapp || phone).trim();
    const nationality = String(formData.get("nationality") || currentUser.nationality || "").trim();
    const destinationCountry = String(formData.get("destinationCountry") || "").trim();
    const passportNumber = String(formData.get("passportNumber") || "").trim();
    const targetTravelDateRaw = String(formData.get("targetTravelDate") || "").trim();
    const urgencyRaw = String(formData.get("urgencyTier") || "STANDARD").toUpperCase();
    const clientNotes = String(formData.get("clientNotes") || "").trim();

    if (!serviceId) {
      return NextResponse.json({ error: "Please select a service." }, { status: 400 });
    }
    if (!fullName || !email || !phone || !nationality) {
      return NextResponse.json(
        { error: "Full name, email, phone, and nationality are required." },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
      include: { requirements: { orderBy: { sortOrder: "asc" } } },
    });
    if (!service || !service.isActive) {
      return NextResponse.json(
        { error: "Selected service is no longer available." },
        { status: 404 }
      );
    }

    const urgencyTier = Object.values(UrgencyTier).includes(urgencyRaw as UrgencyTier)
      ? (urgencyRaw as UrgencyTier)
      : UrgencyTier.STANDARD;

    const targetTravelDate = targetTravelDateRaw ? new Date(targetTravelDateRaw) : null;
    if (targetTravelDate && Number.isNaN(targetTravelDate.getTime())) {
      return NextResponse.json({ error: "Invalid travel date." }, { status: 400 });
    }

    const trackingCode = generateTrackingCode("SNT-PAS");

    const docsToCreate: {
      requirementId: string | null;
      label: string;
      fileName: string;
      storageKey: string;
      mimeType: string;
      sizeBytes: number;
    }[] = [];

    for (const reqItem of service.requirements) {
      const entry = formData.get(`doc_${reqItem.id}`);
      if (entry instanceof File && entry.size > 0) {
        const stored = await saveUploadedFile({
          file: entry,
          folder: `applications/${trackingCode}`,
          allowedMimes: ALLOWED_DOC_MIMES,
          maxBytes: MAX_DOC_BYTES,
        });
        docsToCreate.push({
          requirementId: reqItem.id,
          label: reqItem.title,
          ...stored,
        });
      }
    }

    const extraFiles = formData.getAll("extraDocuments");
    for (const entry of extraFiles) {
      if (entry instanceof File && entry.size > 0) {
        const stored = await saveUploadedFile({
          file: entry,
          folder: `applications/${trackingCode}`,
          allowedMimes: ALLOWED_DOC_MIMES,
          maxBytes: MAX_DOC_BYTES,
        });
        docsToCreate.push({
          requirementId: null,
          label: "Additional Supporting Document",
          ...stored,
        });
      }
    }

    const application = await prisma.application.create({
      data: {
        trackingCode,
        userId: currentUser.id,
        serviceId: service.id,
        fullName,
        email,
        phone,
        whatsapp: whatsapp || null,
        nationality,
        destinationCountry: destinationCountry || null,
        passportNumber: passportNumber || null,
        targetTravelDate,
        urgencyTier,
        clientNotes: clientNotes || null,
        documents: {
          create: docsToCreate,
        },
      },
      include: {
        service: true,
        documents: true,
      },
    });

    // Optional linked flight booking submitted in the same flow (only if no active flight exists)
    const includeFlight =
      String(formData.get("includeFlight") || "") === "true" && !activeFlight;
    let linkedFlight = null;
    if (includeFlight) {
      const flightOrigin = String(formData.get("flightOrigin") || "").trim();
      const flightDestination = String(
        formData.get("flightDestination") || destinationCountry || ""
      ).trim();
      const flightDepRaw = String(
        formData.get("flightDepartureDate") || targetTravelDateRaw || ""
      ).trim();
      const flightRetRaw = String(formData.get("flightReturnDate") || "").trim();
      const tripTypeRaw = String(formData.get("flightTripType") || "ROUND_TRIP").toUpperCase();
      const cabinRaw = String(formData.get("flightCabinClass") || "ECONOMY").toUpperCase();
      const adults = Math.max(1, Math.min(20, Number(formData.get("flightAdults")) || 1));

      if (flightOrigin && flightDestination && flightDepRaw) {
        const depDate = new Date(flightDepRaw);
        const retDate =
          tripTypeRaw === "ROUND_TRIP" && flightRetRaw ? new Date(flightRetRaw) : null;
        if (!Number.isNaN(depDate.getTime())) {
          linkedFlight = await prisma.flightBooking.create({
            data: {
              trackingCode: generateTrackingCode("SNT-FLT"),
              userId: currentUser.id,
              applicationId: application.id,
              tripType: Object.values(TripType).includes(tripTypeRaw as TripType)
                ? (tripTypeRaw as TripType)
                : TripType.ROUND_TRIP,
              origin: flightOrigin,
              destination: flightDestination,
              departureDate: depDate,
              returnDate: retDate && !Number.isNaN(retDate.getTime()) ? retDate : null,
              adults,
              cabinClass: Object.values(CabinClass).includes(cabinRaw as CabinClass)
                ? (cabinRaw as CabinClass)
                : CabinClass.ECONOMY,
              specialRequests: String(formData.get("flightNotes") || "").trim() || null,
              fullName,
              email,
              phone,
              whatsapp: whatsapp || null,
              passportCountry: nationality || null,
            },
          });
        }
      }
    }

    return NextResponse.json({ application, linkedFlight }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not submit application.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
