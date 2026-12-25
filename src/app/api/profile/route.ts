import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, toSafeUser } from "@/lib/auth";
import { getActiveClientSlots } from "@/lib/limits";
import { prisma } from "@/lib/prisma";
import {
  ALLOWED_AVATAR_MIMES,
  MAX_AVATAR_BYTES,
  deleteStoredFile,
  saveUploadedFile,
} from "@/lib/storage";

export async function PATCH(req: NextRequest) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  if (currentUser.role !== "ADMIN") {
    const { activeApplication, activeFlight } = await getActiveClientSlots(
      currentUser.id
    );
    if (activeApplication || activeFlight) {
      return NextResponse.json(
        {
          error:
            "Your profile is locked while you have an active passport or flight package open. It will unlock once our team clears your current package.",
        },
        { status: 403 }
      );
    }
  }

  try {
    const formData = await req.formData();
    const fullName = String(formData.get("fullName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const whatsapp = String(formData.get("whatsapp") || "").trim();
    const nationality = String(formData.get("nationality") || "").trim();
    const maybeAvatar = formData.get("avatar");

    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { error: "Full legal name must be at least 2 characters." },
        { status: 400 }
      );
    }

    let avatarStorageKey = currentUser.avatarStorageKey;
    let avatarMimeType = currentUser.avatarMimeType;

    if (maybeAvatar instanceof File && maybeAvatar.size > 0) {
      if (currentUser.avatarStorageKey && currentUser.role !== "ADMIN") {
        return NextResponse.json(
          {
            error:
              "Your profile photo is locked once uploaded and can only be changed by an administrator.",
          },
          { status: 403 }
        );
      }
      const stored = await saveUploadedFile({
        file: maybeAvatar,
        folder: "avatars",
        allowedMimes: ALLOWED_AVATAR_MIMES,
        maxBytes: MAX_AVATAR_BYTES,
      });
      if (currentUser.avatarStorageKey) {
        await deleteStoredFile(currentUser.avatarStorageKey);
      }
      avatarStorageKey = stored.storageKey;
      avatarMimeType = stored.mimeType;
    }

    const updated = await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        fullName,
        phone: phone || null,
        whatsapp: whatsapp || null,
        nationality: nationality || null,
        avatarStorageKey,
        avatarMimeType,
      },
    });

    return NextResponse.json({ user: toSafeUser(updated) });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not update profile.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
