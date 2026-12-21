"use client";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { IMAGE_MIME_TYPES, MAX_SOURCE_IMAGE_BYTES } from "./enums";

export type FileProblem = { file: string; kind: "invalidType" | "tooLarge" };

export function validateImageFile(file: File): FileProblem | null {
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) return { file: file.name, kind: "invalidType" };
  if (file.size > MAX_SOURCE_IMAGE_BYTES) return { file: file.name, kind: "tooLarge" };
  return null;
}

/**
 * Resizes to at most `maxSize` px on the long edge and re-encodes to WebP
 * (JPEG fallback). Keeps uploads small and fast while staying sharp.
 */
export async function optimizeImage(file: File, maxSize = 2400, quality = 0.86) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const toBlob = (type: string) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), type, quality));
  let blob = await toBlob("image/webp");
  let ext = "webp";
  if (!blob || blob.type !== "image/webp") {
    blob = await toBlob("image/jpeg");
    ext = "jpg";
  }
  if (!blob) throw new Error("encode");
  return { blob, width, height, ext, type: blob.type };
}

/** Optimises and uploads files straight to Supabase Storage (authorised by RLS). */
export async function uploadToStorage(bucket: string, folder: string, file: File, opts?: { maxSize?: number; prefix?: string }) {
  const { blob, width, height, ext, type } = await optimizeImage(file, opts?.maxSize);
  const path = `${folder}/${opts?.prefix ?? ""}${crypto.randomUUID()}.${ext}`;
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType: type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;
  return { path, width, height };
}
