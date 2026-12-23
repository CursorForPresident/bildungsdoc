import { NextResponse } from "next/server";
import { CSRF_COOKIE, assertSameOrigin, isAdminAuthenticated, readAdminRole, verifyCsrf } from "@/lib/cms/auth";

export async function requireAdminSession() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Nicht angemeldet." }, { status: 401 });
  }
  return null;
}

export async function requireAdminMutation(request: Request, options?: { adminOnly?: boolean }) {
  const denied = await requireAdminSession();
  if (denied) return denied;
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
  }
  const csrfCookie = request.headers.get("cookie")?.match(new RegExp(`${CSRF_COOKIE}=([^;]+)`))?.[1];
  if (!verifyCsrf(request, csrfCookie ? decodeURIComponent(csrfCookie) : undefined)) {
    return NextResponse.json({ ok: false, error: "CSRF-Token ungültig. Seite neu laden." }, { status: 403 });
  }
  if (options?.adminOnly && (await readAdminRole()) !== "admin") {
    return NextResponse.json({ ok: false, error: "Dafür fehlt die Admin-Berechtigung." }, { status: 403 });
  }
  return null;
}
