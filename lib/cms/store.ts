import { ADMIN_OVERRIDE_MAX_KEYS, ADMIN_OVERRIDE_MAX_VALUE } from "@/lib/cms/constants";
import { emptyOverrides, type CmsOverrides } from "@/lib/cms/overrides";
import { sanitizePageBlocks } from "@/lib/cms/page-blocks";
import { sanitizeSitePages } from "@/lib/cms/site-pages";
import { isAllowedStoredImage, publicImageSrc, publicText } from "@/lib/cms/public-safe";
import { readStoredJson, writeStoredJson } from "@/lib/durable-json";
import { sanitizeStyle, type CmsStyle } from "@/lib/cms/styles";

export type { CmsOverrides };
export { emptyOverrides, normalizeOverrides } from "@/lib/cms/overrides";

const empty: CmsOverrides = emptyOverrides();

function cleanKey(rawKey: string) {
  if (rawKey.length === 0 || rawKey.length > 120) return null;
  if (rawKey.includes("__proto__") || rawKey.includes("prototype") || rawKey.includes("constructor")) return null;
  if (!/^[a-zA-Z0-9._-]+$/.test(rawKey)) return null;
  return rawKey;
}

function cleanText(value: string) {
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").slice(0, ADMIN_OVERRIDE_MAX_VALUE);
}

function cleanImageUrl(value: string) {
  const trimmed = value.trim().slice(0, ADMIN_OVERRIDE_MAX_VALUE);
  if (!trimmed) return "";
  return isAllowedStoredImage(trimmed) ? trimmed : "";
}

function sanitizeMap(input: unknown, kind: "text" | "image"): Record<string, string> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: Record<string, string> = {};
  for (const [rawKey, rawValue] of Object.entries(input as Record<string, unknown>)) {
    if (Object.keys(out).length >= ADMIN_OVERRIDE_MAX_KEYS) break;
    const key = cleanKey(rawKey);
    if (!key || typeof rawValue !== "string") continue;
    const value = kind === "image" ? cleanImageUrl(rawValue) : cleanText(rawValue);
    if (value.length === 0) continue;
    out[key] = value;
  }
  return out;
}

function sanitizeStyles(input: unknown): Record<string, CmsStyle> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: Record<string, CmsStyle> = {};
  for (const [rawKey, rawValue] of Object.entries(input as Record<string, unknown>)) {
    if (Object.keys(out).length >= ADMIN_OVERRIDE_MAX_KEYS) break;
    const key = cleanKey(rawKey);
    if (!key) continue;
    const style = sanitizeStyle(rawValue);
    if (!style) continue;
    out[key] = style;
  }
  return out;
}

export function sanitizeOverrides(input: unknown): CmsOverrides {
  const body = input && typeof input === "object" ? (input as CmsOverrides) : empty;
  return {
    texts: sanitizeMap(body.texts, "text"),
    images: sanitizeMap(body.images, "image"),
    styles: sanitizeStyles(body.styles),
    pages: sanitizePageBlocks(body.pages),
    sitePages: sanitizeSitePages(body.sitePages),
  };
}

export async function readOverrides(): Promise<CmsOverrides> {
  const parsed = await readStoredJson<CmsOverrides>("overrides.json");
  if (!parsed) return emptyOverrides();
  return {
    updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : undefined,
    texts: sanitizeMap(parsed.texts, "text"),
    images: sanitizeMap(parsed.images, "image"),
    styles: sanitizeStyles(parsed.styles),
    pages: sanitizePageBlocks(parsed.pages),
    sitePages: sanitizeSitePages(parsed.sitePages),
  };
}

export async function writeOverrides(next: CmsOverrides) {
  const clean = sanitizeOverrides(next);
  const payload: CmsOverrides = {
    updatedAt: new Date().toISOString(),
    texts: clean.texts,
    images: clean.images,
    styles: clean.styles,
    pages: clean.pages,
    sitePages: clean.sitePages,
  };
  await writeStoredJson("overrides.json", payload);
  return payload;
}

export function applyText(overrides: CmsOverrides, key: string, fallback: string) {
  return publicText(overrides.texts[key], fallback);
}

export function applyImage(overrides: CmsOverrides, key: string, fallback: string) {
  return publicImageSrc(overrides.images[key], fallback);
}

export function applyStyle(overrides: CmsOverrides, key: string): CmsStyle | undefined {
  return overrides.styles[key];
}
