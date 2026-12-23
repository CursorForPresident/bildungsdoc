import type { CmsOverrides } from "@/lib/cms/overrides";
import { isAllowedStoredImage, isPublicImage } from "@/lib/cms/public-safe";

export function replaceMediaUrl(overrides: CmsOverrides, from: string, to: string): CmsOverrides {
  if (!from || !isAllowedStoredImage(to) || from === to) return overrides;
  const images = { ...overrides.images };
  for (const [key, value] of Object.entries(images)) {
    if (value === from) images[key] = to;
  }
  const pages = { ...overrides.pages };
  for (const [pageId, blocks] of Object.entries(pages)) {
    pages[pageId] = blocks.map((block) => (block.image === from ? { ...block, image: to } : block));
  }
  const sitePages = overrides.sitePages.map((page) => (page.image === from ? { ...page, image: to } : page));
  const mediaAlts = { ...overrides.studio.mediaAlts };
  if (mediaAlts[from] && !mediaAlts[to]) mediaAlts[to] = mediaAlts[from];
  return {
    ...overrides,
    images,
    pages,
    sitePages,
    studio: {
      ...overrides.studio,
      mediaAlts,
      mediaMap: { ...overrides.studio.mediaMap, [from]: to },
    },
  };
}

export function collectMediaUsage(overrides: CmsOverrides) {
  const urls = new Set<string>();
  for (const value of Object.values(overrides.images)) urls.add(value);
  for (const page of overrides.sitePages) if (page.image) urls.add(page.image);
  for (const blocks of Object.values(overrides.pages)) {
    for (const block of blocks) if (block.image) urls.add(block.image);
  }
  return [...urls];
}

export function missingAltEntries(overrides: CmsOverrides) {
  const missing: Array<{ url: string; where: string }> = [];
  for (const page of overrides.sitePages) {
    if (page.image && !page.imageAlt.trim() && !overrides.studio.mediaAlts[page.image]) {
      missing.push({ url: page.image, where: `Seite /${page.slug}` });
    }
  }
  for (const [pageId, blocks] of Object.entries(overrides.pages)) {
    for (const block of blocks) {
      if (block.image && !block.imageAlt.trim() && !overrides.studio.mediaAlts[block.image]) {
        missing.push({ url: block.image, where: `Block ${pageId}` });
      }
    }
  }
  for (const [key, alt] of Object.entries(overrides.texts)) {
    if (!key.endsWith(".alt")) continue;
    if (/Peroenlichkeit/i.test(alt) || /wp-content/i.test(alt)) {
      missing.push({ url: alt, where: `Tippfehler oder Altpfad ${key}` });
    }
  }
  for (const [key, src] of Object.entries(overrides.images)) {
    if (src && (!isPublicImage(src) || /wp-content/i.test(src))) {
      missing.push({ url: src, where: `Gesperrte Quelle ${key}` });
    }
  }
  return missing;
}
