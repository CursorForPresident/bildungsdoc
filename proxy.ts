import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_API = "/api/admin";

function isMutating(method: string) {
  return method === "POST" || method === "PUT" || method === "PATCH" || method === "DELETE";
}

function contentSecurityPolicy(nonce: string) {
  const isDev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://images.pexels.com https://i.ytimg.com https://*.public.blob.vercel-storage.com https://*.blob.vercel-storage.com",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src 'self' https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://www.openstreetmap.org",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
  ].join("; ");
}

async function cmsRedirect(pathname: string) {
  if (pathname.startsWith("/admin") || pathname.startsWith("/api") || pathname.startsWith("/_next")) return null;
  try {
    const { readFile } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const raw = await readFile(join(process.cwd(), "data", "private", "cms-redirects.json"), "utf8");
    const parsed = JSON.parse(raw) as { redirects?: Array<{ from?: string; to?: string; code?: number }> };
    const path = pathname.replace(/\/+$/, "") || "/";
    const rule = (parsed.redirects ?? []).find((item) => item.from === path);
    if (!rule?.to || (rule.code !== 301 && rule.code !== 308)) return null;
    if (!rule.to.startsWith("/") || rule.to.startsWith("//")) return null;
    return { to: rule.to, code: rule.code as 301 | 308 };
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const redirectRule = await cmsRedirect(pathname);
  if (redirectRule) {
    return NextResponse.redirect(new URL(redirectRule.to, request.url), redirectRule.code);
  }
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("x-pathname", pathname);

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

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", contentSecurityPolicy(nonce));

  if (!pathname.startsWith("/_next")) {
    response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    response.headers.set("Pragma", "no-cache");
  }

  if (pathname.startsWith("/admin") || pathname.startsWith(ADMIN_API)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Referrer-Policy", "same-origin");
    response.headers.set("X-Content-Type-Options", "nosniff");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)"],
};
