import { ADMIN_OVERRIDE_MAX_KEYS, ADMIN_OVERRIDE_MAX_VALUE } from "@/lib/cms/constants";
import { emptyOverrides, type CmsOverrides } from "@/lib/cms/overrides";
import { sanitizeBlockList, sanitizePageBlocks } from "@/lib/cms/page-blocks";
import { sanitizeSitePages } from "@/lib/cms/site-pages";
import { isAllowedStoredImage, publicImageSrc, publicText } from "@/lib/cms/public-safe";
import { readCmsJson, writeCmsJson } from "@/lib/durable-json";
import { sanitizeStyle, type CmsStyle } from "@/lib/cms/styles";
import { emptyStudio, sanitizeStudio } from "@/lib/cms/studio";
import { expandVariables } from "@/lib/cms/variables";
import { firstMappedStyle, firstMappedValue, mirrorImageAliases } from "@/lib/cms/image-aliases";
import { sanitizeRichText } from "@/lib/cms/rich-text";
import { lockPinnedCopy, withPinnedTexts } from "@/lib/cms/locked-copy";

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
  return sanitizeRichText(value, ADMIN_OVERRIDE_MAX_VALUE);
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
    const value = kind === "image" ? cleanImageUrl(rawValue) : lockPinnedCopy(key, cleanText(rawValue));
    if (kind === "image" && value.length === 0) continue;
    out[key] = value;
  }
  return kind === "text" ? withPinnedTexts(out) : out;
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

function hydrate(parsed: Partial<CmsOverrides> | null | undefined): CmsOverrides {
  if (!parsed) return emptyOverrides();
  return mirrorImageAliases({
    updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : undefined,
    texts: withPinnedTexts(sanitizeMap(parsed.texts, "text")),
    images: sanitizeMap(parsed.images, "image"),
    styles: sanitizeStyles(parsed.styles),
    pages: sanitizePageBlocks(parsed.pages),
    sitePages: sanitizeSitePages(parsed.sitePages),
    studio: sanitizeStudio(parsed.studio, sanitizeBlockList),
  });
}

export function sanitizeOverrides(input: unknown): CmsOverrides {
  const body = input && typeof input === "object" && !Array.isArray(input) ? (input as CmsOverrides) : empty;
  return mirrorImageAliases({
    texts: sanitizeMap(body.texts, "text"),
    images: sanitizeMap(body.images, "image"),
    styles: sanitizeStyles(body.styles),
    pages: sanitizePageBlocks(body.pages),
    sitePages: sanitizeSitePages(body.sitePages),
    studio: sanitizeStudio(body.studio ?? emptyStudio(), sanitizeBlockList),
  });
}

export async function readOverrides(): Promise<CmsOverrides> {
  const parsed = await readCmsJson<CmsOverrides>("overrides.json");
  if (parsed) return hydrate(parsed);
  return emptyOverrides();
}

export async function readPreviousOverrides(): Promise<CmsOverrides | null> {
  const parsed = await readCmsJson<CmsOverrides>("overrides-prev.json");
  if (!parsed) return null;
  return hydrate(parsed);
}

export async function readDraftOverrides(): Promise<CmsOverrides | null> {
  const parsed = await readCmsJson<CmsOverrides & { cleared?: boolean }>("overrides-draft.json");
  if (!parsed || parsed.cleared || !parsed.updatedAt) return null;
  return hydrate(parsed);
}

export async function readPreviousDraftOverrides(): Promise<CmsOverrides | null> {
  const parsed = await readCmsJson<CmsOverrides>("overrides-draft-prev.json");
  if (!parsed) return null;
  return hydrate(parsed);
}

export async function readEditLock() {
  const parsed = await readCmsJson<{ holder?: string; label?: string; until?: string }>("cms-lock.json");
  if (!parsed?.holder || !parsed.until) return null;
  if (Date.parse(parsed.until) <= Date.now()) return null;
  return { holder: parsed.holder.slice(0, 80), label: (parsed.label || "Bearbeitung").slice(0, 40), until: parsed.until };
}

export async function writeEditLock(lock: { holder: string; label: string; until: string } | null) {
  await writeCmsJson("cms-lock.json", { ...(lock ?? {}), updatedAt: new Date().toISOString() });
  return lock;
}

export async function clearDraftOverrides() {
  await writeCmsJson("overrides-draft.json", { cleared: true, updatedAt: new Date().toISOString() });
}

export async function writeDraftOverrides(next: CmsOverrides, expectedDraftStamp?: string) {
  const currentDraft = await readDraftOverrides();
  if (expectedDraftStamp !== undefined && (currentDraft?.updatedAt || "") !== expectedDraftStamp) {
    return null;
  }
  const clean = sanitizeOverrides(next);
  const payload: CmsOverrides = {
    updatedAt: new Date().toISOString(),
    texts: clean.texts,
    images: clean.images,
    styles: clean.styles,
    pages: clean.pages,
    sitePages: clean.sitePages,
    studio: clean.studio,
  };
  await writeCmsJson("overrides-draft.json", payload);
  return payload;
}

export async function writeOverrides(next: CmsOverrides, expectedStamp?: string) {
  const current = await readOverrides();
  if (expectedStamp !== undefined && (current.updatedAt || "") !== (expectedStamp || "")) {
    return null;
  }
  const clean = sanitizeOverrides(next);
  const payload: CmsOverrides = {
    updatedAt: new Date().toISOString(),
    texts: clean.texts,
    images: clean.images,
    styles: clean.styles,
    pages: clean.pages,
    sitePages: clean.sitePages,
    studio: clean.studio,
  };
  if (current.updatedAt) await writeCmsJson("overrides-prev.json", current);
  const latest = await readOverrides();
  if (expectedStamp !== undefined && (latest.updatedAt || "") !== (expectedStamp || "")) {
    return null;
  }
  await writeCmsJson("overrides.json", payload);
  try {
    const { after } = await import("next/server");
    after(() => {
      void writeCmsJson("cms-redirects.json", { redirects: payload.studio.redirects });
    });
  } catch {
    await writeCmsJson("cms-redirects.json", { redirects: payload.studio.redirects });
  }
  return payload;
}

export function applyText(overrides: CmsOverrides, key: string, fallback: string) {
  return expandVariables(publicText(firstMappedValue(overrides.texts, key), fallback), overrides.studio?.variables);
}

export function applyImage(overrides: CmsOverrides, key: string, fallback: string) {
  const stored = firstMappedValue(overrides.images, key);
  const mapped = overrides.studio?.mediaMap?.[stored || fallback];
  return publicImageSrc(mapped || stored, fallback);
}

export function applyStyle(overrides: CmsOverrides, key: string): CmsStyle | undefined {
  return firstMappedStyle(overrides.styles, key);
}
