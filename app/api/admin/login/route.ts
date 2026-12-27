import { NextResponse } from "next/server";
import {
  ADMIN_KEY_LENGTH,
  ADMIN_SESSION_MAX_AGE,
  ADMIN_UI_COOKIE,
  CSRF_COOKIE,
  SESSION_COOKIE,
  adminConfigError,
  assertSameOrigin,
  clientIp,
  createCsrfToken,
  createSessionToken,
  getAdminKey,
  getEditorKey,
  keysMatch,
  secureCookieOptions,
  verifyCsrf,
} from "@/lib/cms/auth";
import { rememberHit } from "@/lib/durable-json";


export const dynamic = "force-dynamic";
export const revalidate = 0;
export async function GET() {
  return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
}

export async function POST(request: Request) {
  const configError = adminConfigError();
  if (configError) {
    console.error("admin-config", configError);
    return NextResponse.json({ ok: false, error: "Anmeldung ist gerade nicht möglich." }, { status: 503 });
  }

  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
  }

  const cookieHeader = request.headers.get("cookie") ?? "";
  const csrfCookie = cookieHeader.match(new RegExp(`${CSRF_COOKIE}=([^;]+)`))?.[1];
  if (!verifyCsrf(request, csrfCookie)) {
    return NextResponse.json({ ok: false, error: "CSRF-Token ungültig. Seite neu laden." }, { status: 403 });
  }

  const ip = clientIp(request);
  let allowed = false;
  try {
    allowed = await rememberHit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
  } catch {
    return NextResponse.json({ ok: false, error: "Anmeldung ist gerade nicht möglich." }, { status: 503 });
  }
  if (!allowed) {
    return NextResponse.json({ ok: false, error: "Bitte später erneut versuchen.", waitMs: 15 * 60 * 1000 }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { key?: string } | null;
  const key = typeof body?.key === "string" ? body.key.trim() : "";
  const expected = getAdminKey();
  const editor = getEditorKey();
  const adminOk = key.length === ADMIN_KEY_LENGTH && keysMatch(key, expected);
  const editorOk = Boolean(editor) && key.length === ADMIN_KEY_LENGTH && keysMatch(key, editor);
  const valid = adminOk || editorOk;
  const role = adminOk ? "admin" : "editor";

  const response = NextResponse.json(valid ? { ok: true, role } : { ok: false, error: "Key ungültig." }, { status: valid ? 200 : 401 });

  response.cookies.set(CSRF_COOKIE, createCsrfToken(), {
    ...secureCookieOptions(ADMIN_SESSION_MAX_AGE),
    httpOnly: false,
  });

  if (valid) {
    response.cookies.set(SESSION_COOKIE, createSessionToken(role), secureCookieOptions(ADMIN_SESSION_MAX_AGE));
    response.cookies.set(ADMIN_UI_COOKIE, "1", {
      ...secureCookieOptions(ADMIN_SESSION_MAX_AGE),
      httpOnly: false,
    });
  }

  return response;
}
