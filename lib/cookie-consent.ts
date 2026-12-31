export const CONSENT_STORAGE_KEY = "bildungsdoc.cookie-consent";
export const CONSENT_COOKIE_NAME = "bildungsdoc_consent";
export const CONSENT_EVENT = "bildungsdoc:cookie-consent";
export const COOKIE_SETTINGS_EVENT = "bildungsdoc:cookie-settings";

export type CookieConsent = {
  necessary: true;
  media: boolean;
  decidedAt: string;
};

const MAX_AGE = 60 * 60 * 24 * 180;

let cachedRaw: string | null = null;
let cachedValue: CookieConsent | null = null;

function parseConsent(raw: string | null): CookieConsent | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<CookieConsent>;
    if (value?.necessary !== true || typeof value.media !== "boolean" || typeof value.decidedAt !== "string") {
      return null;
    }
    return { necessary: true, media: value.media, decidedAt: value.decidedAt };
  } catch {
    if (raw === "all") return { necessary: true, media: true, decidedAt: "" };
    if (raw === "necessary") return { necessary: true, media: false, decidedAt: "" };
    return null;
  }
}

function readCookie(): string | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split("; ");
  for (const part of parts) {
    if (part.startsWith(`${CONSENT_COOKIE_NAME}=`)) {
      return decodeURIComponent(part.slice(CONSENT_COOKIE_NAME.length + 1));
    }
  }
  return null;
}

function readRaw(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (stored) return stored;
  } catch {
    /* private mode */
  }
  return readCookie();
}

export function readConsent(): CookieConsent | null {
  const raw = readRaw();
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  cachedValue = parseConsent(raw);
  return cachedValue;
}

export function hasMediaConsent() {
  return Boolean(readConsent()?.media);
}

export function writeConsent(media: boolean): CookieConsent {
  const next: CookieConsent = {
    necessary: true,
    media,
    decidedAt: new Date().toISOString(),
  };
  const raw = JSON.stringify(next);
  cachedRaw = raw;
  cachedValue = next;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, raw);
  } catch {
    /* private mode */
  }
  document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(media ? "all" : "necessary")}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax`;
  window.dispatchEvent(new Event(CONSENT_EVENT));
  return next;
}

export function subscribeConsent(onStoreChange: () => void) {
  const handler = (event: Event) => {
    if (event instanceof StorageEvent && event.key && event.key !== CONSENT_STORAGE_KEY) return;
    cachedRaw = null;
    cachedValue = null;
    onStoreChange();
  };
  window.addEventListener(CONSENT_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(CONSENT_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
}
