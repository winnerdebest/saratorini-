import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateTrackingCode } from "@/lib/format";
import { getActiveClientSlots } from "@/lib/limits";
import { CabinClass, TripType } from "@prisma/client";

export async function POST(req: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const { activeFlight } = await getActiveClientSlots(currentUser.id);
    if (activeFlight) {
      return NextResponse.json(
        {
          error: `You already have an active flight booking (${activeFlight.trackingCode}). You can request another flight once our team clears your current booking.`,
        },
        { status: 409 }
      );
    }

    const body = await req.json();
    const tripTypeRaw = String(body.tripType || "ROUND_TRIP").toUpperCase();
    const tripType = Object.values(TripType).includes(tripTypeRaw as TripType)
      ? (tripTypeRaw as TripType)
      : TripType.ROUND_TRIP;

    const cabinRaw = String(body.cabinClass || "ECONOMY").toUpperCase();
    const cabinClass = Object.values(CabinClass).includes(cabinRaw as CabinClass)
      ? (cabinRaw as CabinClass)
      : CabinClass.ECONOMY;

    const origin = String(body.origin || "").trim();
    const destination = String(body.destination || "").trim();
    const departureDateRaw = String(body.departureDate || "").trim();
    const returnDateRaw = String(body.returnDate || "").trim();

    if (!origin || !destination || !departureDateRaw) {
      return NextResponse.json(
        { error: "Origin, destination, and departure date are required." },
        { status: 400 }
      );
    }

    const departureDate = new Date(departureDateRaw);
    if (Number.isNaN(departureDate.getTime())) {
      return NextResponse.json({ error: "Invalid departure date." }, { status: 400 });
    }

    const returnDate =
      tripType === TripType.ROUND_TRIP && returnDateRaw ? new Date(returnDateRaw) : null;
    if (returnDate && Number.isNaN(returnDate.getTime())) {
      return NextResponse.json({ error: "Invalid return date." }, { status: 400 });
    }

    const adults = Math.max(1, Math.min(20, Number(body.adults) || 1));
    const children = Math.max(0, Math.min(20, Number(body.children) || 0));
    const infants = Math.max(0, Math.min(10, Number(body.infants) || 0));

    const fullName = String(body.fullName || currentUser.fullName).trim();
    const email = String(body.email || currentUser.email).trim().toLowerCase();
    const phone = String(body.phone || currentUser.phone || "").trim();
    const whatsapp = String(body.whatsapp || currentUser.whatsapp || phone).trim();
    const passportCountry = String(body.passportCountry || currentUser.nationality || "").trim();

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        { error: "Contact full name, email, and phone are required." },
        { status: 400 }
      );
    }

    const trackingCode = generateTrackingCode("SNT-FLT");

    const flight = await prisma.flightBooking.create({
      data: {
        trackingCode,
        userId: currentUser.id,
        tripType,
        origin,
        destination,
        departureDate,
        returnDate,
        isFlexibleDates: Boolean(body.isFlexibleDates),
        adults,
        children,
        infants,
        cabinClass,
        preferredAirline: String(body.preferredAirline || "").trim() || null,
        multiCityLegs: Array.isArray(body.multiCityLegs) ? body.multiCityLegs : undefined,
        specialRequests: String(body.specialRequests || "").trim() || null,
        fullName,
        email,
        phone,
        whatsapp: whatsapp || null,
        passportCountry: passportCountry || null,
      },
    });

    return NextResponse.json({ flight }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not submit flight booking request.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
