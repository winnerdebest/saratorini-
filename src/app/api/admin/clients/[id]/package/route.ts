import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateTrackingCode } from "@/lib/format";
import { ApplicationStatus, FlightStatus, Role } from "@prisma/client";

interface AppUpdateInput {
  id: string;
  status?: ApplicationStatus;
  invoiceAmount?: string;
  approvalNotes?: string;
}

interface FlightUpdateInput {
  id: string;
  status?: FlightStatus;
  invoiceAmount?: string;
  proposedItinerary?: string;
  approvalNotes?: string;
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id: clientId } = await context.params;

  try {
    const client = await prisma.user.findUnique({ where: { id: clientId } });
    if (!client) {
      return NextResponse.json({ error: "Client not found." }, { status: 404 });
    }

    const body = await req.json();
    const approveAll = Boolean(body.approveAll);
    const clearAll = Boolean(body.clearAll);
    const currency = String(body.currency || "USD").trim().toUpperCase() || "USD";
    const bundleOverrideAmount = String(body.bundleOverrideAmount || "").trim() || null;
    const paymentInstructions = String(body.paymentInstructions || "").trim() || null;
    const invoiceUrl = String(body.invoiceUrl || "").trim() || null;
    const approvalSummary = String(body.approvalSummary || "").trim() || null;
    const isPaid = Boolean(body.isPaid);

    const appUpdates: AppUpdateInput[] = Array.isArray(body.applications)
      ? body.applications
      : [];
    const flightUpdates: FlightUpdateInput[] = Array.isArray(body.flights)
      ? body.flights
      : [];

    const now = new Date();

    await prisma.$transaction(async (tx) => {
      for (const app of appUpdates) {
        const existing = await tx.application.findUnique({
          where: { id: app.id },
        });
        if (!existing || existing.userId !== clientId) continue;

        const nextStatus = clearAll
          ? ApplicationStatus.COMPLETED
          : approveAll
          ? ApplicationStatus.APPROVED
          : app.status &&
            Object.values(ApplicationStatus).includes(app.status)
          ? app.status
          : existing.status;

        await tx.application.update({
          where: { id: app.id },
          data: {
            status: nextStatus,
            invoiceAmount:
              app.invoiceAmount !== undefined
                ? String(app.invoiceAmount).trim() || null
                : existing.invoiceAmount,
            invoiceCurrency: currency,
            approvalNotes:
              app.approvalNotes !== undefined
                ? String(app.approvalNotes).trim() || null
                : existing.approvalNotes,
            paymentInstructions:
              paymentInstructions ?? existing.paymentInstructions,
            approvedAt:
              nextStatus === ApplicationStatus.APPROVED && !existing.approvedAt
                ? now
                : existing.approvedAt,
          },
        });
      }

      for (const fl of flightUpdates) {
        const existing = await tx.flightBooking.findUnique({
          where: { id: fl.id },
        });
        if (!existing || existing.userId !== clientId) continue;

        const nextStatus = clearAll
          ? FlightStatus.COMPLETED
          : approveAll
          ? FlightStatus.APPROVED
          : fl.status && Object.values(FlightStatus).includes(fl.status)
          ? fl.status
          : existing.status;

        await tx.flightBooking.update({
          where: { id: fl.id },
          data: {
            status: nextStatus,
            invoiceAmount:
              fl.invoiceAmount !== undefined
                ? String(fl.invoiceAmount).trim() || null
                : existing.invoiceAmount,
            invoiceCurrency: currency,
            proposedItinerary:
              fl.proposedItinerary !== undefined
                ? String(fl.proposedItinerary).trim() || null
                : existing.proposedItinerary,
            approvalNotes:
              fl.approvalNotes !== undefined
                ? String(fl.approvalNotes).trim() || null
                : existing.approvalNotes,
            paymentInstructions:
              paymentInstructions ?? existing.paymentInstructions,
            approvedAt:
              (nextStatus === FlightStatus.APPROVED ||
                nextStatus === FlightStatus.TICKETED) &&
              !existing.approvedAt
                ? now
                : existing.approvedAt,
          },
        });
      }

      const existingPkg = await tx.billingPackage.findUnique({
        where: { userId: clientId },
      });

      await tx.billingPackage.upsert({
        where: { userId: clientId },
        update: {
          currency,
          bundleOverrideAmount,
          paymentInstructions,
          invoiceUrl,
          approvalSummary,
          isPaid,
        },
        create: {
          packageCode:
            existingPkg?.packageCode || generateTrackingCode("SNT-PKG"),
          userId: clientId,
          currency,
          bundleOverrideAmount,
          paymentInstructions,
          invoiceUrl,
          approvalSummary,
          isPaid,
        },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not update client package.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
