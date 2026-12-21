import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_MAX_AGE,
  CSRF_COOKIE,
  adminConfigError,
  createCsrfToken,
  isAdminAuthenticated,
  secureCookieOptions,
} from "@/lib/cms/auth";

export async function GET() {
  const configError = adminConfigError();
  const ok = configError ? false : await isAdminAuthenticated();
  const response = NextResponse.json({
    ok,
    configured: !configError,
    error: configError || undefined,
  });

  const jar = await cookies();
  const existing = jar.get(CSRF_COOKIE)?.value;
  const token = existing && existing.length >= 32 ? existing : createCsrfToken();
  response.cookies.set(CSRF_COOKIE, token, {
    ...secureCookieOptions(ADMIN_SESSION_MAX_AGE),
    httpOnly: false,
  });

  return response;
}
