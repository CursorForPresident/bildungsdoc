import { headers } from "next/headers";

function trimSlash(value: string) {
  return value.replace(/\/$/, "");
}

export async function siteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
  if (fromEnv) return trimSlash(fromEnv);

  try {
    const jar = await headers();
    const host = jar.get("x-forwarded-host") || jar.get("host");
    const proto = jar.get("x-forwarded-proto") || (host?.includes("localhost") ? "http" : "https");
    if (host) return `${proto}://${host}`;
  } catch {
    // Build-Zeit ohne Request.
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export async function absoluteUrl(path = "/") {
  const base = await siteUrl();
  if (!path || path === "/") return `${base}/`;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
