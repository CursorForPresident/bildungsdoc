import { emptyStudio, type CmsStudio } from "@/lib/cms/studio";
import { publicEvents } from "@/lib/cms/events";
import { sitePageIsLive } from "@/lib/cms/publish";
import type { CmsOverrides } from "@/lib/cms/overrides";
import { emptyOverrides } from "@/lib/cms/overrides";
import { mirrorImageAliases } from "@/lib/cms/image-aliases";

function publicStudio(studio: CmsStudio | undefined): CmsStudio {
  const empty = emptyStudio();
  const source = studio ?? empty;
  return {
    ...empty,
    variables: source.variables ?? empty.variables,
    mediaAlts: source.mediaAlts ?? {},
    mediaMap: source.mediaMap ?? {},
    tokens: source.tokens ?? empty.tokens,
    approvedEmbeds: source.approvedEmbeds ?? [],
    events: publicEvents(source.events),
    hiddenFields: source.hiddenFields ?? [],
  };
}

export function toPublicOverrides(input: CmsOverrides | null | undefined): CmsOverrides {
  const source = mirrorImageAliases(input ?? emptyOverrides());
  const hidden = new Set(source.studio?.hiddenFields ?? []);
  const texts: Record<string, string> = {};
  for (const [key, value] of Object.entries(source.texts ?? {})) {
    if (!hidden.has(key) && !hidden.has(key.replace(/\.alt$/, ""))) texts[key] = value;
  }
  const images: Record<string, string> = {};
  for (const [key, value] of Object.entries(source.images ?? {})) {
    if (!hidden.has(key)) images[key] = value;
  }
  const styles: CmsOverrides["styles"] = {};
  for (const [key, value] of Object.entries(source.styles ?? {})) {
    if (!hidden.has(key)) styles[key] = value;
  }
  const pages: CmsOverrides["pages"] = {};
  for (const [pageId, blocks] of Object.entries(source.pages ?? {})) {
    const visible = (blocks ?? []).filter((block) => !block.hidden);
    if (visible.length > 0) pages[pageId] = visible;
  }
  return {
    updatedAt: source.updatedAt,
    texts,
    images,
    styles,
    pages,
    sitePages: (source.sitePages ?? []).filter((page) => sitePageIsLive(page)),
    studio: publicStudio(source.studio),
  };
}
