import { NextResponse } from "next/server";
import {
  ADMIN_UI_COOKIE,
  CSRF_COOKIE,
  SESSION_COOKIE,
  assertSameOrigin,
  secureCookieOptions,
} from "@/lib/cms/auth";


export const dynamic = "force-dynamic";
export const revalidate = 0;
export async function GET() {
  return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { ...secureCookieOptions(0), maxAge: 0 });
  response.cookies.set(ADMIN_UI_COOKIE, "", { ...secureCookieOptions(0), maxAge: 0, httpOnly: false });
  response.cookies.set(CSRF_COOKIE, "", { ...secureCookieOptions(0), maxAge: 0, httpOnly: false });
  return response;
}
