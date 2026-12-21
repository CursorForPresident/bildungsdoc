import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_API = "/api/admin";

function isMutating(method: string) {
  return method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith(ADMIN_API) && isMutating(request.method)) {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host) {
      try {
        if (new URL(origin).host !== host) {
          return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
      }
    }

    const contentType = request.headers.get("content-type") ?? "";
    const isUpload = pathname === "/api/admin/upload";
    if (
      contentType &&
      !contentType.includes("application/json") &&
      !(isUpload && contentType.includes("multipart/form-data"))
    ) {
      return NextResponse.json({ ok: false, error: "Content-Type nicht erlaubt." }, { status: 415 });
    }
  }

  if (pathname.startsWith("/admin") || pathname.startsWith(ADMIN_API)) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Referrer-Policy", "same-origin");
    response.headers.set("X-Content-Type-Options", "nosniff");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
