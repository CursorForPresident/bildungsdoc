import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import {
  ADMIN_KEY_LENGTH,
  ADMIN_RATE_MS,
  ADMIN_SECRET_MIN_LENGTH,
  ADMIN_SESSION_MAX_AGE,
  CSRF_COOKIE,
  RATE_COOKIE,
  SESSION_COOKIE,
} from "@/lib/cms/constants";

export {
  ADMIN_KEY_LENGTH,
  ADMIN_RATE_MS,
  ADMIN_SESSION_MAX_AGE,
  CSRF_COOKIE,
  RATE_COOKIE,
  SESSION_COOKIE,
};

const loginAttempts = new Map<string, number>();

function isProduction() {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}

export function getAdminKey() {
  const key = process.env.ADMIN_KEY ?? "";
  return key.length === ADMIN_KEY_LENGTH ? key : "";
}

export function getSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET ?? "";
  if (secret.length >= ADMIN_SECRET_MIN_LENGTH) return secret;
  if (!isProduction() && getAdminKey()) {
    return `dev-only-${getAdminKey()}-bildungsdoc-session`;
  }
  return "";
}

export function adminConfigError() {
  if (!getAdminKey()) {
    return "ADMIN_KEY fehlt oder ist nicht genau 24 Zeichen lang.";
  }
  if (!getSessionSecret()) {
    return "ADMIN_SESSION_SECRET fehlt oder ist zu kurz (mindestens 32 Zeichen).";
  }
  return null;
}

export function keysMatch(input: string, expected: string) {
  if (!expected || input.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(input, "utf8"), Buffer.from(expected, "utf8"));
  } catch {
    return false;
  }
}

function safeEqualHex(a: string, b: string) {
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(Buffer.from(a, "utf8"), Buffer.from(b, "utf8"));
  } catch {
    return false;
  }
}

export function createSessionToken() {
  const secret = getSessionSecret();
  if (!secret) throw new Error("ADMIN_SESSION_SECRET missing");
  const exp = Date.now() + ADMIN_SESSION_MAX_AGE * 1000;
  const nonce = randomBytes(16).toString("hex");
  const payload = `1.${exp}.${nonce}`;
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined) {
  const secret = getSessionSecret();
  if (!secret || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 4) return false;
  const [flag, expRaw, nonce, sig] = parts;
  if (!flag || !expRaw || !nonce || !sig) return false;
  const payload = `${flag}.${expRaw}.${nonce}`;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  if (!safeEqualHex(expected, sig)) return false;
  const exp = Number(expRaw);
  return flag === "1" && Number.isFinite(exp) && exp > Date.now();
}

export async function isAdminAuthenticated() {
  if (adminConfigError()) return false;
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

export function createCsrfToken() {
  return randomBytes(24).toString("hex");
}

export function verifyCsrf(request: Request, cookieValue: string | undefined) {
  const header = request.headers.get("x-csrf-token")?.trim() ?? "";
  if (!cookieValue || !header || cookieValue.length < 32) return false;
  return safeEqualHex(cookieValue, header);
}

export function assertSameOrigin(request: Request) {
  const host = request.headers.get("host");
  if (!host) return false;
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  const referer = request.headers.get("referer");
  if (!referer) return !isProduction();
  try {
    return new URL(referer).host === host;
  } catch {
    return false;
  }
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded.slice(0, 64);
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "unknown";
}

export function readRateLimit(value: string | undefined) {
  const last = Number(value ?? "");
  if (!Number.isFinite(last) || last <= 0) return { blocked: false, waitMs: 0 };
  const waitMs = ADMIN_RATE_MS - (Date.now() - last);
  if (waitMs > 0) return { blocked: true, waitMs };
  return { blocked: false, waitMs: 0 };
}

export function checkIpRateLimit(ip: string) {
  const last = loginAttempts.get(ip) ?? 0;
  const waitMs = ADMIN_RATE_MS - (Date.now() - last);
  if (waitMs > 0) return { blocked: true, waitMs };
  loginAttempts.set(ip, Date.now());
  if (loginAttempts.size > 5_000) {
    const cutoff = Date.now() - ADMIN_RATE_MS * 20;
    for (const [key, ts] of loginAttempts) {
      if (ts < cutoff) loginAttempts.delete(key);
    }
  }
  return { blocked: false, waitMs: 0 };
}

export function secureCookieOptions(maxAge: number) {
  return {
    httpOnly: true as const,
    sameSite: "strict" as const,
    secure: isProduction(),
    path: "/",
    maxAge,
  };
}
