import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { CSRF_COOKIE, assertSameOrigin, isAdminAuthenticated, verifyCsrf } from "@/lib/cms/auth";
import { ADMIN_PAYLOAD_MAX_BYTES } from "@/lib/cms/constants";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";
import { readOverrides, sanitizeOverrides, writeOverrides } from "@/lib/cms/store";

export async function GET() {
  const overrides = await readOverrides();
  return NextResponse.json({ ok: true, overrides });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }

  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
  }

  const csrfCookie = request.headers.get("cookie")?.match(new RegExp(`${CSRF_COOKIE}=([^;]+)`))?.[1];
  if (!verifyCsrf(request, csrfCookie ? decodeURIComponent(csrfCookie) : undefined)) {
    return NextResponse.json({ ok: false, error: "CSRF-Token ungültig. Seite neu laden." }, { status: 403 });
  }

  const lengthHeader = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(lengthHeader) && lengthHeader > ADMIN_PAYLOAD_MAX_BYTES) {
    return NextResponse.json({ ok: false, error: "Payload zu groß." }, { status: 413 });
  }

  const raw = await request.text();
  if (raw.length > ADMIN_PAYLOAD_MAX_BYTES) {
    return NextResponse.json({ ok: false, error: "Payload zu groß." }, { status: 413 });
  }

  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "Ungültige Daten." }, { status: 400 });
  }

  const body = sanitizeOverrides(parsed);

  try {
    const overrides = await writeOverrides(body);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, overrides });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
