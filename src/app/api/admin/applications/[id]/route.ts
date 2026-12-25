import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus, Role } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;

  try {
    const body = await req.json();
    const existing = await prisma.application.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const nextStatus =
      body.status &&
      Object.values(ApplicationStatus).includes(body.status as ApplicationStatus)
        ? (body.status as ApplicationStatus)
        : existing.status;

    const shouldStampApproved =
      nextStatus === ApplicationStatus.APPROVED && !existing.approvedAt;

    const updated = await prisma.application.update({
      where: { id },
      data: {
        status: nextStatus,
        publicStatusNote:
          body.publicStatusNote !== undefined
            ? String(body.publicStatusNote).trim() || null
            : existing.publicStatusNote,
        invoiceReference:
          body.invoiceReference !== undefined
            ? String(body.invoiceReference).trim() || null
            : existing.invoiceReference,
        invoiceAmount:
          body.invoiceAmount !== undefined
            ? String(body.invoiceAmount).trim() || null
            : existing.invoiceAmount,
        invoiceCurrency:
          body.invoiceCurrency !== undefined
            ? String(body.invoiceCurrency).trim().toUpperCase() || "USD"
            : existing.invoiceCurrency,
        invoiceUrl:
          body.invoiceUrl !== undefined
            ? String(body.invoiceUrl).trim() || null
            : existing.invoiceUrl,
        paymentInstructions:
          body.paymentInstructions !== undefined
            ? String(body.paymentInstructions).trim() || null
            : existing.paymentInstructions,
        approvalNotes:
          body.approvalNotes !== undefined
            ? String(body.approvalNotes).trim() || null
            : existing.approvalNotes,
        approvalDocumentUrl:
          body.approvalDocumentUrl !== undefined
            ? String(body.approvalDocumentUrl).trim() || null
            : existing.approvalDocumentUrl,
        internalNotes:
          body.internalNotes !== undefined
            ? String(body.internalNotes).trim() || null
            : existing.internalNotes,
        approvedAt: shouldStampApproved ? new Date() : existing.approvedAt,
      },
    });

    return NextResponse.json({ application: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
