import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const STORAGE_ROOT = path.resolve(
  process.cwd(),
  process.env.STORAGE_DIR || "./storage/uploads"
);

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

function resolveSafePath(storageKey: string): string {
  const normalized = path.normalize(storageKey).replace(/^(\.\.(\/|\\|$))+/, "");
  const fullPath = path.resolve(STORAGE_ROOT, normalized);
  if (!fullPath.startsWith(STORAGE_ROOT)) {
    throw new Error("Invalid storage path");
  }
  return fullPath;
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
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const storageKey = `${safeFolder}/${uniqueName}`;
  const fullPath = resolveSafePath(storageKey);

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(fullPath, Buffer.from(arrayBuffer));

  return {
    storageKey,
    fileName: file.name.slice(0, 180) || `document${ext}`,
    mimeType: file.type,
    sizeBytes: file.size,
  };
}

export async function readStoredFile(storageKey: string): Promise<Buffer> {
  const fullPath = resolveSafePath(storageKey);
  return fs.readFile(fullPath);
}

export async function deleteStoredFile(storageKey: string): Promise<void> {
  try {
    const fullPath = resolveSafePath(storageKey);
    await fs.unlink(fullPath);
  } catch {
    // Ignore if already removed
  }
}
