import { head, put } from "@vercel/blob";
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

export class ReadonlyStoreError extends Error {
  constructor() {
    super("READONLY");
    this.name = "ReadonlyStoreError";
  }
}

function blobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN || "";
}

export function hasBlobStore() {
  return blobToken().length > 0;
}

export async function readStoredJson<T>(name: string): Promise<T | null> {
  if (blobToken()) {
    try {
      const meta = await head(`bildungsdoc/${name}`, { token: blobToken() });
      const response = await fetch(meta.url, { cache: "no-store" });
      if (response.ok) return (await response.json()) as T;
    } catch {
      // Noch kein Blob, die mitgelieferte Datei gilt.
    }
  }
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "data", name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function writeStoredJson(name: string, value: unknown) {
  const body = JSON.stringify(value);
  if (blobToken()) {
    await put(`bildungsdoc/${name}`, body, {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      token: blobToken(),
    });
    return "blob" as const;
  }
  const filePath = path.join(process.cwd(), "data", name);
  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, body, "utf8");
    return "file" as const;
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "EROFS" || code === "EPERM" || code === "EACCES" || process.env.VERCEL) {
      throw new ReadonlyStoreError();
    }
    throw error;
  }
}

export async function rememberNonce(nonce: string, exp: number): Promise<"new" | "used"> {
  if (!/^\d{7}$/.test(nonce)) return "used";
  const name = `guard-nonces/${nonce}.json`;
  const existing = await readStoredJson<{ exp?: number }>(name);
  if (existing && typeof existing.exp === "number" && existing.exp > Date.now()) return "used";
  await writeStoredJson(name, { exp });
  return "new";
}

export async function rememberHit(bucket: string, limit: number, windowMs: number) {
  const safe = createHash("sha256").update(bucket).digest("hex").slice(0, 32);
  const name = `guard-rates/${safe}.json`;
  const now = Date.now();
  const existing = await readStoredJson<{ hits?: unknown }>(name);
  const hits = Array.isArray(existing?.hits)
    ? existing.hits.filter((hit): hit is number => typeof hit === "number" && now - hit < windowMs)
    : [];
  if (hits.length >= limit) return false;
  hits.push(now);
  await writeStoredJson(name, { hits });
  return true;
}

export const STORE_READONLY_MESSAGE =
  "Auf diesem Server gibt es keinen dauerhaften Speicher. Die Änderung ist nicht gesichert. Mit „JSON exportieren“ sicherst du den Stand. Dauerhaft wird das Speichern, sobald Blob-Speicher verbunden ist.";
