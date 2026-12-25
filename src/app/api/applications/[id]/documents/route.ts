import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_DOC_MIMES,
  MAX_DOC_BYTES,
  deleteStoredFile,
  saveUploadedFile,
} from "@/lib/storage";
import { ApplicationStatus, DocumentStatus } from "@prisma/client";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const { id } = await context.params;
  const application = await prisma.application.findUnique({ where: { id } });
  if (!application || application.userId !== currentUser.id) {
    return NextResponse.json({ error: "Application not found." }, { status: 404 });
  }

  if (
    application.status === ApplicationStatus.APPROVED ||
    application.status === ApplicationStatus.READY_FOR_DELIVERY ||
    application.status === ApplicationStatus.COMPLETED ||
    application.status === ApplicationStatus.CANCELLED
  ) {
    return NextResponse.json(
      { error: "Documents are locked once an application has been approved or finalized." },
      { status: 400 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const replaceDocumentId = String(formData.get("replaceDocumentId") || "").trim();
    const label = String(formData.get("label") || "Supporting Document").trim();

    if (!(file instanceof File) || file.size <= 0) {
      return NextResponse.json({ error: "Please attach a file." }, { status: 400 });
    }

    const stored = await saveUploadedFile({
      file,
      folder: `applications/${application.trackingCode}`,
      allowedMimes: ALLOWED_DOC_MIMES,
      maxBytes: MAX_DOC_BYTES,
    });

    let document;
    if (replaceDocumentId) {
      const existing = await prisma.applicationDocument.findUnique({
        where: { id: replaceDocumentId },
      });
      if (!existing || existing.applicationId !== application.id) {
        return NextResponse.json({ error: "Document not found." }, { status: 404 });
      }
      await deleteStoredFile(existing.storageKey);
      document = await prisma.applicationDocument.update({
        where: { id: existing.id },
        data: {
          fileName: stored.fileName,
          storageKey: stored.storageKey,
          mimeType: stored.mimeType,
          sizeBytes: stored.sizeBytes,
          status: DocumentStatus.PENDING,
          reviewerNote: null,
        },
      });
    } else {
      document = await prisma.applicationDocument.create({
        data: {
          applicationId: application.id,
          label: label || "Supporting Document",
          ...stored,
        },
      });
    }

    if (application.status === ApplicationStatus.ACTION_REQUIRED) {
      await prisma.application.update({
        where: { id: application.id },
        data: { status: ApplicationStatus.UNDER_REVIEW },
      });
    }

    return NextResponse.json({ document }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
