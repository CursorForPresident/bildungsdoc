import type { PageBlocksMap } from "@/lib/cms/page-blocks";
import type { SitePage } from "@/lib/cms/site-pages";
import type { CmsStyle } from "@/lib/cms/styles";

export type CmsOverrides = {
  updatedAt?: string;
  texts: Record<string, string>;
  images: Record<string, string>;
  styles: Record<string, CmsStyle>;
  pages: PageBlocksMap;
  sitePages: SitePage[];
};

export function emptyOverrides(): CmsOverrides {
  return { texts: {}, images: {}, styles: {}, pages: {}, sitePages: [] };
}

export function normalizeOverrides(input?: Partial<CmsOverrides> | null): CmsOverrides {
  return {
    updatedAt: typeof input?.updatedAt === "string" ? input.updatedAt : undefined,
    texts: input?.texts ?? {},
    images: input?.images ?? {},
    styles: input?.styles ?? {},
    pages: input?.pages ?? {},
    sitePages: Array.isArray(input?.sitePages) ? input.sitePages : [],
  };
}
