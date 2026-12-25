import { prisma } from "./prisma";

export const ALLOWED_DOC_MIMES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const ALLOWED_AVATAR_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_DOC_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5 MB

function mimeToExt(mime: string): string {
  switch (mime) {
    case "application/pdf":
      return ".pdf";
    case "image/jpeg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    default:
      return "";
  }
}

function sanitizeSegment(input: string): string {
  return input.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 64) || "file";
}

function randomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export interface StoredFileResult {
  storageKey: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export async function saveUploadedFile(params: {
  file: File;
  folder: string;
  allowedMimes: Set<string>;
  maxBytes: number;
}): Promise<StoredFileResult> {
  const { file, folder, allowedMimes, maxBytes } = params;

  if (!allowedMimes.has(file.type)) {
    throw new Error(
      `Unsupported file format (${file.type || "unknown"}). Accepted formats: ${Array.from(allowedMimes)
        .map((m) => m.split("/")[1].toUpperCase())
        .join(", ")}.`
    );
  }

  if (file.size <= 0 || file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`File size must be between 1 byte and ${limitMb} MB.`);
  }

  const ext = mimeToExt(file.type);
  const safeFolder = folder
    .split("/")
    .map((s) => sanitizeSegment(s))
    .join("/");
  const uniqueName = `${Date.now()}-${randomHex(6)}${ext}`;
  const storageKey = `${safeFolder}/${uniqueName}`;
  const fileName = file.name.slice(0, 180) || `document${ext}`;
  const data = new Uint8Array(await file.arrayBuffer());

  await prisma.storedFile.create({
    data: {
      storageKey,
      fileName,
      mimeType: file.type,
      sizeBytes: file.size,
      data,
    },
  });

  return {
    storageKey,
    fileName,
    mimeType: file.type,
    sizeBytes: file.size,
  };
}

export async function readStoredFile(storageKey: string): Promise<Uint8Array> {
  const record = await prisma.storedFile.findUnique({
    where: { storageKey },
    select: { data: true },
  });

  if (!record) {
    throw new Error("Stored file not found.");
  }

  return record.data;
}

export async function deleteStoredFile(storageKey: string): Promise<void> {
  try {
    await prisma.storedFile.deleteMany({
      where: { storageKey },
    });
  } catch {
    // Ignore if already removed
  }
}
