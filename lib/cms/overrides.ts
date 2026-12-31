import type { PageBlocksMap } from "@/lib/cms/page-blocks";
import { sanitizeSitePages, type SitePage } from "@/lib/cms/site-pages";
import type { CmsStyle } from "@/lib/cms/styles";
import { emptyStudio, sanitizeStudio, type CmsStudio } from "@/lib/cms/studio";
import { sanitizeBlockList } from "@/lib/cms/page-blocks";
import { mirrorImageAliases } from "@/lib/cms/image-aliases";
import { withPinnedTexts } from "@/lib/cms/locked-copy";

export type CmsOverrides = {
  updatedAt?: string;
  texts: Record<string, string>;
  images: Record<string, string>;
  styles: Record<string, CmsStyle>;
  pages: PageBlocksMap;
  sitePages: SitePage[];
  studio: CmsStudio;
};

export function emptyOverrides(): CmsOverrides {
  return { texts: {}, images: {}, styles: {}, pages: {}, sitePages: [], studio: emptyStudio() };
}

function isSafeOverrideKey(key: string) {
  if (!key || key.length > 120) return false;
  if (key === "__proto__" || key === "prototype" || key === "constructor") return false;
  if (key.includes("__proto__") || key.includes("prototype") || key.includes("constructor")) return false;
  return /^[a-zA-Z0-9._-]+$/.test(key);
}

function cleanStringMap(input: unknown): Record<string, string> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!isSafeOverrideKey(key) || typeof value !== "string") continue;
    out[key] = value;
  }
  return out;
}

function cleanObjectMap<T>(input: unknown): Record<string, T> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: Record<string, T> = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!isSafeOverrideKey(key) || value == null) continue;
    out[key] = value as T;
  }
  return out;
}

export function normalizeOverrides(input?: Partial<CmsOverrides> | null): CmsOverrides {
  if (!input || typeof input !== "object" || Array.isArray(input)) return emptyOverrides();
  return mirrorImageAliases({
    updatedAt: typeof input.updatedAt === "string" ? input.updatedAt : undefined,
    texts: withPinnedTexts(cleanStringMap(input.texts)),
    images: cleanStringMap(input.images),
    styles: cleanObjectMap<CmsStyle>(input.styles),
    pages: cleanObjectMap(input.pages),
    sitePages: sanitizeSitePages(input.sitePages),
    studio: sanitizeStudio(input.studio, sanitizeBlockList),
  });
}
