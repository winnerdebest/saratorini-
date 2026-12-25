import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DocumentStatus, Role } from "@prisma/client";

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
    const statusRaw = String(body.status || "").toUpperCase();
    if (!Object.values(DocumentStatus).includes(statusRaw as DocumentStatus)) {
      return NextResponse.json({ error: "Invalid document status." }, { status: 400 });
    }

    const updated = await prisma.applicationDocument.update({
      where: { id },
      data: {
        status: statusRaw as DocumentStatus,
        reviewerNote:
          body.reviewerNote !== undefined
            ? String(body.reviewerNote).trim() || null
            : undefined,
      },
    });

    return NextResponse.json({ document: updated });
  } catch {
    return NextResponse.json({ error: "Document update failed." }, { status: 400 });
  }
}
