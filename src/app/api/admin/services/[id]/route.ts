import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";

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
    const updated = await prisma.service.update({
      where: { id },
      data: {
        name: body.name !== undefined ? String(body.name).trim() : undefined,
        summary: body.summary !== undefined ? String(body.summary).trim() : undefined,
        turnaroundLabel:
          body.turnaroundLabel !== undefined
            ? String(body.turnaroundLabel).trim()
            : undefined,
        startingFeeNote:
          body.startingFeeNote !== undefined
            ? String(body.startingFeeNote).trim()
            : undefined,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
        showPassportVisual:
          body.showPassportVisual !== undefined
            ? Boolean(body.showPassportVisual)
            : undefined,
      },
    });
    return NextResponse.json({ service: updated });
  } catch {
    return NextResponse.json({ error: "Service update failed." }, { status: 400 });
  }
}
