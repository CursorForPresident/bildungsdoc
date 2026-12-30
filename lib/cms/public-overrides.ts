import { sanitizePageSeoMap } from "@/lib/cms/page-seo";
import { emptyStudio, type CmsStudio } from "@/lib/cms/studio";
import { publicEvents } from "@/lib/cms/events";
import { sitePageIsLive } from "@/lib/cms/publish";
import type { CmsOverrides } from "@/lib/cms/overrides";
import { emptyOverrides } from "@/lib/cms/overrides";
import { mirrorImageAliases } from "@/lib/cms/image-aliases";
import { fixPublicCopy } from "@/lib/cms/public-safe";
import { lockPinnedCopy } from "@/lib/cms/locked-copy";
import { isPlaceholderFaq } from "@/lib/faq-categories";
import type { PageBlock } from "@/lib/cms/page-blocks";
import type { SitePage } from "@/lib/cms/site-pages";

function publicCopy(value: string) {
  return fixPublicCopy(value);
}

function publicBlock(block: PageBlock): PageBlock {
  return {
    ...block,
    heading: publicCopy(block.heading),
    text: publicCopy(block.text),
    imageAlt: publicCopy(block.imageAlt),
    label: publicCopy(block.label),
    question: publicCopy(block.question),
    answer: publicCopy(block.answer),
    innerBlocks: (block.innerBlocks ?? []).filter((child) => !child.hidden).map(publicBlock),
    gallery: (block.gallery ?? []).map((item) => ({ ...item, alt: publicCopy(item.alt) })),
    tableRows: (block.tableRows ?? []).map((row) => row.map((cell) => publicCopy(cell))),
  };
}

function publicSitePage(page: SitePage): SitePage {
  return {
    ...page,
    title: publicCopy(page.title),
    lead: publicCopy(page.lead),
    imageAlt: publicCopy(page.imageAlt),
    seoTitle: publicCopy(page.seoTitle),
    seoDescription: publicCopy(page.seoDescription),
  };
}

function publicStudio(studio: CmsStudio | undefined): CmsStudio {
  const empty = emptyStudio();
  const source = studio ?? empty;
  const mediaAlts: Record<string, string> = {};
  for (const [key, value] of Object.entries(source.mediaAlts ?? {})) {
    mediaAlts[key] = publicCopy(value);
  }
  return {
    ...empty,
    variables: (source.variables ?? empty.variables).map((item) => ({
      ...item,
      label: publicCopy(item.label),
      value: publicCopy(item.value),
    })),
    mediaAlts,
    mediaMap: source.mediaMap ?? {},
    tokens: source.tokens ?? empty.tokens,
    approvedEmbeds: source.approvedEmbeds ?? [],
    events: publicEvents(source.events),
    hiddenFields: source.hiddenFields ?? [],
    pageSeo: sanitizePageSeoMap(source.pageSeo),
    patterns: (source.patterns ?? []).map((pattern) => ({
      ...pattern,
      name: publicCopy(pattern.name),
      blocks: (pattern.blocks ?? []).map(publicBlock),
    })),
  };
}

export function toPublicOverrides(input: CmsOverrides | null | undefined): CmsOverrides {
  const source = mirrorImageAliases(input ?? emptyOverrides());
  const hidden = new Set(source.studio?.hiddenFields ?? []);
  const customPages = new Map((source.sitePages ?? []).map((page) => [page.slug, page]));
  const placeholderFaqIds = new Set<string>();
  for (const [key, value] of Object.entries(source.texts ?? {})) {
    const match = key.match(/^faq\.item\.(.+)\.q$/);
    if (match && isPlaceholderFaq(publicCopy(value))) placeholderFaqIds.add(match[1]);
  }
  const texts: Record<string, string> = {};
  for (const [key, value] of Object.entries(source.texts ?? {})) {
    if (hidden.has(key) || hidden.has(key.replace(/\.alt$/, ""))) continue;
    const faqMatch = key.match(/^faq\.item\.(.+)\.(q|a|praxis)$/);
    if (faqMatch && placeholderFaqIds.has(faqMatch[1])) continue;
    texts[key] = publicCopy(lockPinnedCopy(key, value));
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
    const custom = customPages.get(pageId);
    if (custom && !sitePageIsLive(custom)) continue;
    const visible = (blocks ?? []).filter((block) => !block.hidden).map(publicBlock);
    if (visible.length > 0) pages[pageId] = visible;
  }
  return {
    updatedAt: source.updatedAt,
    texts,
    images,
    styles,
    pages,
    sitePages: (source.sitePages ?? []).filter((page) => sitePageIsLive(page)).map(publicSitePage),
    studio: publicStudio(source.studio),
  };
}
