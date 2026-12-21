import { readCsrfToken } from "@/lib/cms/client";
import { compressImageFile } from "@/lib/compress-image";

function kilobytes(bytes: number) {
  return Math.max(1, Math.round(bytes / 1024));
}

export async function uploadImageFile(file: File) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Bitte eine Bilddatei wählen: JPG, PNG oder WebP.");
  }
  const compressed = await compressImageFile(file);
  const type = compressed.blob.type === "image/jpeg" ? "image/jpeg" : "image/webp";
  const body = new FormData();
  body.append("file", new File([compressed.blob], type === "image/jpeg" ? "bild.jpg" : "bild.webp", { type }));
  const response = await fetch("/api/admin/upload", {
    method: "POST",
    credentials: "same-origin",
    headers: { "X-CSRF-Token": readCsrfToken() },
    body,
  });
  const data = (await response.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string; bytes?: number };
  if (!response.ok || !data.ok || !data.url) {
    throw new Error(data.error || `Upload fehlgeschlagen (${response.status}).`);
  }
  const stored = data.bytes && data.bytes > 0 ? data.bytes : compressed.compressedBytes;
  return {
    url: data.url,
    originalKilobytes: kilobytes(compressed.originalBytes),
    kilobytes: kilobytes(stored),
  };
}

export function compressionNote(uploaded: { originalKilobytes: number; kilobytes: number }) {
  return `Von ${uploaded.originalKilobytes} KB auf ${uploaded.kilobytes} KB komprimiert.`;
}
