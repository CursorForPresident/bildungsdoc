import { NextResponse } from "next/server";
import {
  ADMIN_KEY_LENGTH,
  ADMIN_RATE_MS,
  ADMIN_SESSION_MAX_AGE,
  CSRF_COOKIE,
  RATE_COOKIE,
  SESSION_COOKIE,
  adminConfigError,
  assertSameOrigin,
  checkIpRateLimit,
  clientIp,
  createCsrfToken,
  createSessionToken,
  getAdminKey,
  keysMatch,
  readRateLimit,
  secureCookieOptions,
  verifyCsrf,
} from "@/lib/cms/auth";

export async function POST(request: Request) {
  const configError = adminConfigError();
  if (configError) {
    return NextResponse.json({ ok: false, error: configError }, { status: 503 });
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
  const ipRate = checkIpRateLimit(ip);
  if (ipRate.blocked) {
    return NextResponse.json(
      { ok: false, error: `Bitte ${Math.ceil(ipRate.waitMs / 1000)} Sekunden warten.`, waitMs: ipRate.waitMs },
      { status: 429 },
    );
  }

  const rateCookie = cookieHeader.match(new RegExp(`${RATE_COOKIE}=([^;]+)`))?.[1];
  const cookieRate = readRateLimit(rateCookie);
  if (cookieRate.blocked) {
    return NextResponse.json(
      {
        ok: false,
        error: `Bitte ${Math.ceil(cookieRate.waitMs / 1000)} Sekunden warten.`,
        waitMs: cookieRate.waitMs,
      },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => null)) as { key?: string } | null;
  const key = typeof body?.key === "string" ? body.key.trim() : "";
  const expected = getAdminKey();
  const valid = key.length === ADMIN_KEY_LENGTH && keysMatch(key, expected);

  const response = NextResponse.json(
    valid ? { ok: true } : { ok: false, error: "Key ungültig." },
    { status: valid ? 200 : 401 },
  );

  response.cookies.set(RATE_COOKIE, String(Date.now()), secureCookieOptions(Math.ceil(ADMIN_RATE_MS / 1000)));
  response.cookies.set(CSRF_COOKIE, createCsrfToken(), {
    ...secureCookieOptions(ADMIN_SESSION_MAX_AGE),
    httpOnly: false,
  });

  if (valid) {
    response.cookies.set(SESSION_COOKIE, createSessionToken(), secureCookieOptions(ADMIN_SESSION_MAX_AGE));
  }

  return response;
}
