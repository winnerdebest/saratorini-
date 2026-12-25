import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, hashPassword, toSafeUser } from "@/lib/auth";
import {
  ALLOWED_AVATAR_MIMES,
  MAX_AVATAR_BYTES,
  saveUploadedFile,
} from "@/lib/storage";

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let fullName = "";
    let email = "";
    let password = "";
    let phone = "";
    let whatsapp = "";
    let nationality = "";
    let avatarFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      fullName = String(formData.get("fullName") || "").trim();
      email = String(formData.get("email") || "").trim().toLowerCase();
      password = String(formData.get("password") || "");
      phone = String(formData.get("phone") || "").trim();
      whatsapp = String(formData.get("whatsapp") || "").trim();
      nationality = String(formData.get("nationality") || "").trim();
      const maybeAvatar = formData.get("avatar");
      if (maybeAvatar instanceof File && maybeAvatar.size > 0) {
        avatarFile = maybeAvatar;
      }
    } else {
      const body = await req.json();
      fullName = String(body.fullName || "").trim();
      email = String(body.email || "").trim().toLowerCase();
      password = String(body.password || "");
      phone = String(body.phone || "").trim();
      whatsapp = String(body.whatsapp || "").trim();
      nationality = String(body.nationality || "").trim();
    }

    if (!fullName || fullName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full legal name." },
        { status: 400 }
      );
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!password || password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    let avatarStorageKey: string | null = null;
    let avatarMimeType: string | null = null;

    if (avatarFile) {
      const stored = await saveUploadedFile({
        file: avatarFile,
        folder: "avatars",
        allowedMimes: ALLOWED_AVATAR_MIMES,
        maxBytes: MAX_AVATAR_BYTES,
      });
      avatarStorageKey = stored.storageKey;
      avatarMimeType = stored.mimeType;
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        fullName,
        phone: phone || null,
        whatsapp: whatsapp || phone || null,
        nationality: nationality || null,
        avatarStorageKey,
        avatarMimeType,
      },
    });

    await createSession(user.id);

    return NextResponse.json({ user: toSafeUser(user) }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to create account right now.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
