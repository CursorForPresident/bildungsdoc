import { put } from "@vercel/blob";
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { CSRF_COOKIE, assertSameOrigin, isAdminAuthenticated, verifyCsrf } from "@/lib/cms/auth";
import { STORE_READONLY_MESSAGE } from "@/lib/durable-json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const MAX_BYTES = 2_500_000;

function imageKind(bytes: Buffer) {
  if (bytes.length > 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") {
    return "webp" as const;
  }
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8) return "jpeg" as const;
  if (bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png" as const;
  return null;
}

function uploadError(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (/token|credential|unauthorized|forbidden/i.test(message)) {
    return "Der Bildspeicher ist nicht verbunden. In Vercel muss BLOB_READ_WRITE_TOKEN für Production gesetzt sein.";
  }
  if (message) return `Upload fehlgeschlagen. ${message.replace(/vercel_blob_rw_[a-z0-9_]+/gi, "Token").slice(0, 180)}`;
  return "Upload fehlgeschlagen.";
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
  }
  const csrfCookie = request.headers.get("cookie")?.match(new RegExp(`${CSRF_COOKIE}=([^;]+)`))?.[1];
  if (!verifyCsrf(request, csrfCookie ? decodeURIComponent(csrfCookie) : undefined)) {
    return NextResponse.json({ ok: false, error: "CSRF-Token ungültig." }, { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, error: "Keine Datei." }, { status: 400 });
  }
  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json({ ok: false, error: "Datei zu groß (max. 2,5 MB nach Komprimierung)." }, { status: 413 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = imageKind(bytes);
  if (!kind) {
    return NextResponse.json({ ok: false, error: "Die Datei ist kein gültiges Bild. Bitte JPG, PNG oder WebP wählen." }, { status: 415 });
  }
  const extension = kind === "jpeg" ? "jpg" : kind;
  const contentType = kind === "jpeg" ? "image/jpeg" : kind === "png" ? "image/png" : "image/webp";
  const name = `cms-${Date.now()}-${randomBytes(6).toString("hex")}.${extension}`;

  try {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`bildungsdoc/${name}`, bytes, {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: 60,
        contentType,
        token: process.env.BLOB_READ_WRITE_TOKEN,
      });
      return NextResponse.json({ ok: true, url: blob.url, bytes: bytes.length });
    }

    const dir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), bytes);
    return NextResponse.json({ ok: true, url: `/uploads/${name}`, bytes: bytes.length });
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (!process.env.BLOB_READ_WRITE_TOKEN && (code === "EROFS" || code === "EPERM" || code === "EACCES" || process.env.VERCEL)) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: uploadError(error) }, { status: 500 });
  }
}
