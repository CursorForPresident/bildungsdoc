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

export function normalizeOverrides(input?: Partial<CmsOverrides> | null): CmsOverrides {
  if (!input || typeof input !== "object" || Array.isArray(input)) return emptyOverrides();
  return mirrorImageAliases({
    updatedAt: typeof input.updatedAt === "string" ? input.updatedAt : undefined,
    texts: withPinnedTexts(input.texts && typeof input.texts === "object" && !Array.isArray(input.texts) ? input.texts : {}),
    images: input.images && typeof input.images === "object" && !Array.isArray(input.images) ? input.images : {},
    styles: input.styles && typeof input.styles === "object" && !Array.isArray(input.styles) ? input.styles : {},
    pages: input.pages && typeof input.pages === "object" && !Array.isArray(input.pages) ? input.pages : {},
    sitePages: sanitizeSitePages(input.sitePages),
    studio: sanitizeStudio(input.studio, sanitizeBlockList),
  });
}
