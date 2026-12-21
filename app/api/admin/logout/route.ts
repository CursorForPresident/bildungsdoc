import { NextResponse } from "next/server";
import {
  CSRF_COOKIE,
  SESSION_COOKIE,
  assertSameOrigin,
  createCsrfToken,
  secureCookieOptions,
} from "@/lib/cms/auth";

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { ...secureCookieOptions(0), maxAge: 0 });
  response.cookies.set(CSRF_COOKIE, createCsrfToken(), {
    ...secureCookieOptions(60 * 60),
    httpOnly: false,
  });
  return response;
}
