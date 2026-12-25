import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_AVATAR_MIMES,
  MAX_AVATAR_BYTES,
  deleteStoredFile,
  saveUploadedFile,
} from "@/lib/storage";
import { Role } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentUser();
  if (!admin || admin.role !== Role.ADMIN) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const { id } = await context.params;
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "Client not found." }, { status: 404 });
  }

  try {
    const formData = await req.formData();
    const avatar = formData.get("avatar");

    if (!(avatar instanceof File) || avatar.size <= 0) {
      return NextResponse.json(
        { error: "Please select a portrait image file." },
        { status: 400 }
      );
    }

    const stored = await saveUploadedFile({
      file: avatar,
      folder: "avatars",
      allowedMimes: ALLOWED_AVATAR_MIMES,
      maxBytes: MAX_AVATAR_BYTES,
    });

    if (target.avatarStorageKey) {
      await deleteStoredFile(target.avatarStorageKey);
    }

    await prisma.user.update({
      where: { id: target.id },
      data: {
        avatarStorageKey: stored.storageKey,
        avatarMimeType: stored.mimeType,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not update client portrait.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
