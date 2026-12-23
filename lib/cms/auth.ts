import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import {
  ADMIN_KEY_LENGTH,
  ADMIN_RATE_MS,
  ADMIN_SECRET_MIN_LENGTH,
  ADMIN_SESSION_MAX_AGE,
  ADMIN_UI_COOKIE,
  CSRF_COOKIE,
  RATE_COOKIE,
  SESSION_COOKIE,
} from "@/lib/cms/constants";

export {
  ADMIN_KEY_LENGTH,
  ADMIN_RATE_MS,
  ADMIN_SESSION_MAX_AGE,
  ADMIN_UI_COOKIE,
  CSRF_COOKIE,
  RATE_COOKIE,
  SESSION_COOKIE,
};

function isProduction() {
  return process.env.NODE_ENV === "production" || process.env.VERCEL === "1";
}

export type AdminRole = "admin" | "editor";

export function getAdminKey() {
  const key = process.env.ADMIN_KEY ?? "";
  return key.length === ADMIN_KEY_LENGTH ? key : "";
}

export function getEditorKey() {
  const key = process.env.EDITOR_KEY ?? "";
  if (key.length !== ADMIN_KEY_LENGTH) return "";
  if (key === getAdminKey()) return "";
  return key;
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

export function createSessionToken(role: AdminRole = "admin") {
  const secret = getSessionSecret();
  if (!secret) throw new Error("ADMIN_SESSION_SECRET missing");
  const exp = Date.now() + ADMIN_SESSION_MAX_AGE * 1000;
  const nonce = randomBytes(16).toString("hex");
  const payload = `1.${exp}.${nonce}.${role}`;
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function readSessionRole(token: string | undefined): AdminRole | null {
  const secret = getSessionSecret();
  if (!secret || !token) return null;
  const parts = token.split(".");
  if (parts.length === 4) {
    const [flag, expRaw, nonce, sig] = parts;
    if (!flag || !expRaw || !nonce || !sig) return null;
    const payload = `${flag}.${expRaw}.${nonce}`;
    const expected = createHmac("sha256", secret).update(payload).digest("hex");
    if (!safeEqualHex(expected, sig)) return null;
    const exp = Number(expRaw);
    if (flag === "1" && Number.isFinite(exp) && exp > Date.now()) return "admin";
    return null;
  }
  if (parts.length !== 5) return null;
  const [flag, expRaw, nonce, role, sig] = parts;
  if (!flag || !expRaw || !nonce || !role || !sig) return null;
  if (role !== "admin" && role !== "editor") return null;
  const payload = `${flag}.${expRaw}.${nonce}.${role}`;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  if (!safeEqualHex(expected, sig)) return null;
  const exp = Number(expRaw);
  if (flag === "1" && Number.isFinite(exp) && exp > Date.now()) return role;
  return null;
}

export function verifySessionToken(token: string | undefined) {
  return readSessionRole(token) !== null;
}

export async function isAdminAuthenticated() {
  if (adminConfigError()) return false;
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}

export async function readAdminRole(): Promise<AdminRole | null> {
  if (adminConfigError()) return null;
  const jar = await cookies();
  return readSessionRole(jar.get(SESSION_COOKIE)?.value);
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


export function secureCookieOptions(maxAge: number) {
  return {
    httpOnly: true as const,
    sameSite: "strict" as const,
    secure: isProduction(),
    path: "/",
    maxAge,
  };
}
