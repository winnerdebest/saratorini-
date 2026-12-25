import { ApplicationStatus, FlightStatus } from "@prisma/client";
import { prisma } from "./prisma";

export const CLEARED_APP_STATUSES: ApplicationStatus[] = [
  ApplicationStatus.COMPLETED,
  ApplicationStatus.CANCELLED,
];

export const CLEARED_FLIGHT_STATUSES: FlightStatus[] = [
  FlightStatus.COMPLETED,
  FlightStatus.CANCELLED,
];

export async function getActiveClientSlots(userId: string) {
  const [activeApplication, activeFlight] = await Promise.all([
    prisma.application.findFirst({
      where: {
        userId,
        status: { notIn: CLEARED_APP_STATUSES },
      },
      include: { service: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.flightBooking.findFirst({
      where: {
        userId,
        status: { notIn: CLEARED_FLIGHT_STATUSES },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return { activeApplication, activeFlight };
}
