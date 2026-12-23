import { del, get, head, put } from "@vercel/blob";
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from "node:crypto";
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
      if (response.ok) {
        const raw = await response.text();
        return parseStoredJson<T>(raw);
      }
    } catch {
      // Noch kein Blob, die mitgelieferte Datei gilt.
    }
  }
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "data", name), "utf8");
    return parseStoredJson<T>(raw);
  } catch {
    return null;
  }
}

async function streamToText(stream: ReadableStream<Uint8Array> | NodeJS.ReadableStream) {
  return new Response(stream as BodyInit).text();
}

function parseStoredJson<T>(raw: string): T | null {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function readPrivateJson<T>(name: string): Promise<T | null> {
  if (blobToken()) {
    try {
      const result = await get(`bildungsdoc/private/${name}`, {
        access: "private",
        token: blobToken(),
        useCache: false,
      });
      if (result?.stream) {
        const raw = await streamToText(result.stream);
        return parseStoredJson<T>(raw);
      }
    } catch {
      // Noch kein privater Blob.
    }
    if (process.env.VERCEL) return null;
  }
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "data", "private", name), "utf8");
    return parseStoredJson<T>(raw);
  } catch {
    return null;
  }
}

function inboxSecret() {
  return process.env.ADMIN_SESSION_SECRET || "";
}

function inboxKey() {
  const secret = inboxSecret();
  if (secret.length < 32) throw new Error("INBOX_SECRET");
  return createHash("sha256").update(secret).digest();
}

function sealedPath(name: string) {
  const secret = inboxSecret();
  if (secret.length < 32) throw new Error("INBOX_SECRET");
  const id = createHmac("sha256", secret).update(`inbox:${name}`).digest("hex").slice(0, 40);
  return `bildungsdoc/inbox/${id}.json`;
}

function seal(value: unknown) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", inboxKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return JSON.stringify({
    v: 1,
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    data: encrypted.toString("base64"),
  });
}

function unseal<T>(raw: string): T | null {
  try {
    const parsed = JSON.parse(raw) as { v?: number; iv?: string; tag?: string; data?: string };
    if (parsed.v !== 1 || !parsed.iv || !parsed.tag || !parsed.data) return null;
    const decipher = createDecipheriv("aes-256-gcm", inboxKey(), Buffer.from(parsed.iv, "base64"));
    decipher.setAuthTag(Buffer.from(parsed.tag, "base64"));
    const plain = Buffer.concat([decipher.update(Buffer.from(parsed.data, "base64")), decipher.final()]).toString("utf8");
    return JSON.parse(plain) as T;
  } catch {
    return null;
  }
}

async function readSealedBlob(access: "private" | "public", name: string) {
  if (access === "private") {
    const result = await get(sealedPath(name), {
      access: "private",
      token: blobToken(),
      useCache: false,
    });
    if (!result?.stream) return null;
    return streamToText(result.stream);
  }
  const meta = await head(sealedPath(name), { token: blobToken() });
  const response = await fetch(meta.url, { cache: "no-store" });
  if (!response.ok) return null;
  return response.text();
}

export async function readSealedJson<T>(name: string): Promise<T | null> {
  if (!blobToken()) return null;
  for (const access of ["private", "public"] as const) {
    try {
      const raw = await readSealedBlob(access, name);
      if (!raw) continue;
      const parsed = unseal<T>(raw);
      if (parsed) return parsed;
    } catch {
      // Nächste Ablage versuchen.
    }
  }
  return null;
}

export async function writeSealedJson(name: string, value: unknown) {
  if (!blobToken()) throw new ReadonlyStoreError();
  const body = seal(value);
  const options = {
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    token: blobToken(),
  } as const;
  try {
    await put(sealedPath(name), body, { ...options, access: "private" });
  } catch {
    await put(sealedPath(name), body, { ...options, access: "public" });
  }
}

export async function writePrivateJson(name: string, value: unknown) {
  const body = JSON.stringify(value);
  if (blobToken()) {
    try {
      await put(`bildungsdoc/private/${name}`, body, {
        access: "private",
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: "application/json",
        token: blobToken(),
      });
      return "blob" as const;
    } catch {
      await writeSealedJson(name, value);
      return "blob" as const;
    }
  }
  const filePath = path.join(process.cwd(), "data", "private", name);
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

export async function deletePublicJson(name: string) {
  if (!blobToken()) return;
  try {
    await del(`bildungsdoc/${name}`, { token: blobToken() });
  } catch {
    // Alte öffentliche Datei fehlt bereits.
  }
}

export async function readCmsJson<T>(name: string): Promise<T | null> {
  const privateValue = await readPrivateJson<T>(name);
  if (privateValue) return privateValue;
  const sealedValue = await readSealedJson<T>(name);
  if (sealedValue) return sealedValue;
  return readStoredJson<T>(name);
}

async function privateBlobReadable(name: string) {
  if (!blobToken()) return false;
  try {
    const result = await get(`bildungsdoc/private/${name}`, {
      access: "private",
      token: blobToken(),
      useCache: false,
    });
    return Boolean(result?.stream);
  } catch {
    return false;
  }
}

export async function writeCmsJson(name: string, value: unknown) {
  const stored = await writePrivateJson(name, value);
  if (await privateBlobReadable(name)) {
    await deletePublicJson(name);
  }
  return stored;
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
