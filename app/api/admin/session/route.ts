import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_MAX_AGE,
  CSRF_COOKIE,
  adminConfigError,
  createCsrfToken,
  isAdminAuthenticated,
  readAdminRole,
  secureCookieOptions,
} from "@/lib/cms/auth";


export const dynamic = "force-dynamic";
export const revalidate = 0;
export async function GET(request: Request) {
  const configError = adminConfigError();
  if (configError) console.error("admin-config", configError);
  const ok = configError ? false : await isAdminAuthenticated();
  const role = ok ? await readAdminRole() : null;
  const response = NextResponse.json({ ok, role });

  const referer = request.headers.get("referer") ?? "";
  let fromAdmin = false;
  try {
    fromAdmin = Boolean(referer && new URL(referer).pathname.startsWith("/admin"));
  } catch {
    fromAdmin = false;
  }

  if (ok || fromAdmin) {
    const jar = await cookies();
    const existing = jar.get(CSRF_COOKIE)?.value;
    const token = existing && existing.length >= 32 ? existing : createCsrfToken();
    response.cookies.set(CSRF_COOKIE, token, {
      ...secureCookieOptions(ADMIN_SESSION_MAX_AGE),
      httpOnly: false,
    });
  }

  return response;
}
