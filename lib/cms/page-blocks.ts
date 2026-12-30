import { isApprovedMediaUrl } from "@/lib/cms/approved-media";
import { isAllowedStoredImage } from "@/lib/cms/public-safe";
import { sanitizeRichText } from "@/lib/cms/rich-text";
import { PADDING_TOKENS, SIZE_OPTIONS } from "@/lib/cms/styles";

type PatternLike = { id: string; name: string; blocks: PageBlock[] };

export const PAGE_BLOCK_TYPES = [
  "text",
  "headingText",
  "quote",
  "imageText",
  "faqLink",
  "list",
  "cover",
  "separator",
  "spacer",
  "group",
  "gallery",
  "table",
  "embed",
] as const;
export type PageBlockType = (typeof PAGE_BLOCK_TYPES)[number];
export type BlockColumns = 1 | 2 | 3;
export type BlockSplit = 50 | 66 | 33 | 100;
export type BlockBackground = "white" | "muted" | "dark";
export const BLOCK_LAYOUTS = ["stack", "split", "imageLeft", "imageRight", "card"] as const;
export type BlockLayout = (typeof BLOCK_LAYOUTS)[number];
export type BlockImageSide = "left" | "right";
export const BUTTON_STYLES = ["link", "solid", "outline"] as const;
export type ButtonStyle = (typeof BUTTON_STYLES)[number];
export const BUTTON_RADII = ["0px", "8px", "16px", "24px", "999px"] as const;
export const BLOCK_ALIGNS = ["left", "center", "right", "wide", "full"] as const;
export type BlockAlign = (typeof BLOCK_ALIGNS)[number];
export const BLOCK_FONT_SIZES = SIZE_OPTIONS.map((item) => item.value);
export const BLOCK_PAD_TOKENS = ["", ...PADDING_TOKENS] as const;
export const CONTAINER_TYPES = ["group", "cover"] as const;
export const MAX_BLOCK_DEPTH = 3;
export const MAX_INNER_BLOCKS = 16;

export const BLOCK_TYPE_LABEL: Record<PageBlockType, string> = {
  text: "Absatz",
  headingText: "Überschrift",
  quote: "Zitat",
  imageText: "Bild + Text",
  faqLink: "Button / Link",
  list: "Liste",
  cover: "Cover",
  separator: "Trenner",
  spacer: "Abstand",
  group: "Gruppe",
  gallery: "Galerie",
  table: "Tabelle",
  embed: "Einbettung",
};

export type GalleryImage = { url: string; alt: string };

export type PageBlock = {
  id: string;
  type: PageBlockType;
  heading: string;
  text: string;
  image: string;
  imageAlt: string;
  href: string;
  label: string;
  question: string;
  answer: string;
  hidden: boolean;
  columns: BlockColumns;
  split: BlockSplit;
  span: number;
  background: BlockBackground;
  patternId: string;
  layout: BlockLayout;
  imageOn: boolean;
  imageSide: BlockImageSide;
  buttonStyle: ButtonStyle;
  buttonColor: string;
  buttonRadius: string;
  htmlId: string;
  cssClass: string;
  align: BlockAlign;
  fontSize: string;
  paddingY: string;
  locked: boolean;
  innerBlocks: PageBlock[];
  gallery: GalleryImage[];
  tableRows: string[][];
};

export type PageBlocksMap = Record<string, PageBlock[]>;

const MAX_PAGES = 80;
const MAX_BLOCKS = 30;
const PAGE_ID = /^[a-zA-Z0-9._-]{1,80}$/;
const BLOCK_ID = /^[a-zA-Z0-9_-]{6,40}$/;
const FONT_SIZE_SET = new Set<string>(BLOCK_FONT_SIZES);
const PAD_SET = new Set<string>(BLOCK_PAD_TOKENS);

export function pageIdFromPath(pathname: string) {
  const clean = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (clean === "/") return "home";
  return clean
    .replace(/^\//, "")
    .replace(/\//g, ".")
    .replace(/[^a-zA-Z0-9._-]/g, "")
    .slice(0, 80);
}

export function isContainerType(type: PageBlockType) {
  return type === "group" || type === "cover";
}

export function emptyPageBlock(type: PageBlockType, id: string): PageBlock {
  const imageLayout = type === "imageText" || type === "cover";
  return {
    id,
    type,
    heading: type === "headingText" || type === "imageText" || type === "cover" || type === "group" || type === "gallery" || type === "table" ? "Neue Überschrift" : "",
    text:
      type === "list"
        ? "Erster Punkt\nZweiter Punkt"
        : type === "text" || type === "headingText" || type === "imageText" || type === "cover"
          ? "Neuer Text."
          : "",
    image: "",
    imageAlt: "",
    href: type === "faqLink" ? "/kontakt" : "",
    label: type === "faqLink" ? "Mehr erfahren" : "",
    question: type === "faqLink" ? "Neue Frage" : "",
    answer: type === "faqLink" ? "Neue Antwort." : "",
    hidden: false,
    columns: type === "gallery" ? 3 : 1,
    split: 50,
    span: 12,
    background: type === "cover" ? "dark" : "white",
    patternId: "",
    layout: imageLayout ? "imageLeft" : "stack",
    imageOn: imageLayout,
    imageSide: "left",
    buttonStyle: type === "faqLink" ? "solid" : "link",
    buttonColor: "#0A0A0A",
    buttonRadius: "999px",
    htmlId: "",
    cssClass: "",
    align: type === "cover" ? "full" : "wide",
    fontSize: "",
    paddingY: type === "spacer" ? "48px" : "",
    locked: false,
    innerBlocks: [],
    gallery: [],
    tableRows: type === "table" ? [
      ["", ""],
      ["", ""],
    ] : [],
  };
}

export function textBlockFromLayout(
  id: string,
  layout: BlockLayout,
  imageOn: boolean,
  image = "",
  imageAlt = "",
): PageBlock {
  const wantsImage = imageOn || layout === "imageLeft" || layout === "imageRight";
  const block = emptyPageBlock(wantsImage ? "imageText" : "text", id);
  return {
    ...block,
    type: wantsImage ? "imageText" : "text",
    heading: wantsImage || layout === "card" ? "Neue Überschrift" : "",
    layout,
    imageOn: wantsImage,
    imageSide: layout === "imageRight" ? "right" : "left",
    columns: layout === "split" ? 2 : 1,
    background: layout === "card" ? "muted" : "white",
    image,
    imageAlt,
  };
}

export function transformBlock(block: PageBlock, type: PageBlockType): PageBlock {
  const next = emptyPageBlock(type, block.id);
  return {
    ...next,
    heading: block.heading || next.heading,
    text: block.text || next.text,
    image: block.image,
    imageAlt: block.imageAlt,
    href: block.href || next.href,
    label: block.label || next.label,
    question: block.question || next.question,
    answer: block.answer || next.answer,
    hidden: block.hidden,
    columns: block.columns,
    split: block.split,
    span: block.span,
    background: type === "cover" ? "dark" : block.background,
    patternId: block.patternId,
    htmlId: block.htmlId,
    cssClass: block.cssClass,
    align: block.align,
    fontSize: block.fontSize,
    paddingY: type === "spacer" ? block.paddingY || "48px" : block.paddingY,
    locked: block.locked,
    imageOn: type === "imageText" || type === "cover" ? true : block.imageOn,
    innerBlocks: isContainerType(type) ? block.innerBlocks : [],
    gallery: type === "gallery" ? block.gallery : [],
    tableRows: type === "table" ? (block.tableRows.length > 0 ? block.tableRows : next.tableRows) : [],
  };
}

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").trim().slice(0, max);
}

export function cleanPublicHref(value: unknown) {
  const raw = cleanText(value, 300);
  if (!raw) return "";
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("://") && !raw.includes("\\")) {
    return raw.slice(0, 180);
  }
  if (/^mailto:[^\s]+$/i.test(raw) || /^tel:[+\d\s().-]+$/i.test(raw)) {
    return raw.slice(0, 180);
  }
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" && !url.username && !url.password) return url.toString().slice(0, 300);
  } catch {
    return "";
  }
  return "";
}

function sanitizeColumns(value: unknown): BlockColumns {
  return value === 2 || value === 3 ? value : 1;
}

function sanitizeSplit(value: unknown): BlockSplit {
  return value === 66 || value === 33 || value === 100 ? value : 50;
}

function sanitizeSpan(value: unknown) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 12;
  return Math.min(12, Math.max(1, Math.round(n)));
}

function sanitizeBackground(value: unknown): BlockBackground {
  return value === "muted" || value === "dark" ? value : "white";
}

function sanitizeLayout(value: unknown, type: PageBlockType): BlockLayout {
  if (BLOCK_LAYOUTS.includes(value as BlockLayout)) return value as BlockLayout;
  if (type === "imageText" || type === "cover") return "imageLeft";
  return "stack";
}

function sanitizeAlign(value: unknown, type: PageBlockType): BlockAlign {
  if (BLOCK_ALIGNS.includes(value as BlockAlign)) return value as BlockAlign;
  return type === "cover" ? "full" : "wide";
}

function sanitizeGallery(input: unknown): GalleryImage[] {
  if (!Array.isArray(input)) return [];
  const out: GalleryImage[] = [];
  for (const item of input) {
    if (out.length >= 12) break;
    if (!item || typeof item !== "object") continue;
    const row = item as Record<string, unknown>;
    const url = cleanText(row.url, 500);
    if (!url || !isApprovedMediaUrl(url)) continue;
    out.push({ url, alt: cleanText(row.alt, 180) });
  }
  return out;
}

function sanitizeTable(input: unknown): string[][] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, 20).map((row) => {
    if (!Array.isArray(row)) return [""];
    return row.slice(0, 8).map((cell) => cleanText(cell, 200));
  });
}

export function sanitizeBlock(input: unknown, depth = 0): PageBlock | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const type = PAGE_BLOCK_TYPES.includes(raw.type as PageBlockType) ? (raw.type as PageBlockType) : null;
  const id = typeof raw.id === "string" && BLOCK_ID.test(raw.id) ? raw.id : null;
  if (!type || !id) return null;
  const image = cleanText(raw.image, 500);
  const patternId = typeof raw.patternId === "string" && BLOCK_ID.test(raw.patternId) ? raw.patternId : "";
  const layout = sanitizeLayout(raw.layout, type);
  const imageOn =
    raw.imageOn === true ||
    layout === "imageLeft" ||
    layout === "imageRight" ||
    type === "cover" ||
    (raw.imageOn !== false && (type === "imageText" || Boolean(image)));
  const fontSize = typeof raw.fontSize === "string" && FONT_SIZE_SET.has(raw.fontSize) ? raw.fontSize : "";
  const paddingY = typeof raw.paddingY === "string" && PAD_SET.has(raw.paddingY) ? raw.paddingY : type === "spacer" ? "48px" : "";
  const innerBlocks =
    isContainerType(type) && depth < MAX_BLOCK_DEPTH ? sanitizeBlockList(raw.innerBlocks, depth + 1).slice(0, MAX_INNER_BLOCKS) : [];
  return {
    id,
    type,
    heading: cleanText(raw.heading, 240),
    text: sanitizeRichText(typeof raw.text === "string" ? raw.text : "", 4000),
    image: image && isAllowedStoredImage(image) ? image : "",
    imageAlt: cleanText(raw.imageAlt, 180),
    href: cleanPublicHref(raw.href),
    label: cleanText(raw.label, 120),
    question: cleanText(raw.question, 240),
    answer: sanitizeRichText(typeof raw.answer === "string" ? raw.answer : "", 4000),
    hidden: raw.hidden === true,
    columns: layout === "split" ? 2 : sanitizeColumns(raw.columns),
    split: sanitizeSplit(raw.split),
    span: sanitizeSpan(raw.span),
    background: layout === "card" ? "muted" : sanitizeBackground(raw.background),
    patternId,
    layout,
    imageOn,
    imageSide: raw.imageSide === "right" || layout === "imageRight" ? "right" : "left",
    buttonStyle: BUTTON_STYLES.includes(raw.buttonStyle as ButtonStyle) ? (raw.buttonStyle as ButtonStyle) : "link",
    buttonColor:
      typeof raw.buttonColor === "string" && /^#[0-9a-fA-F]{6}$/.test(raw.buttonColor)
        ? raw.buttonColor
        : "#0A0A0A",
    buttonRadius: typeof raw.buttonRadius === "string" && (BUTTON_RADII as readonly string[]).includes(raw.buttonRadius) ? raw.buttonRadius : "999px",
    htmlId: typeof raw.htmlId === "string" && /^[A-Za-z][\w:-]{0,79}$/.test(raw.htmlId.trim()) ? raw.htmlId.trim() : "",
    cssClass: typeof raw.cssClass === "string"
      ? raw.cssClass
          .split(/\s+/)
          .filter((token) => /^[A-Za-z][A-Za-z0-9_-]{0,40}$/.test(token))
          .slice(0, 8)
          .join(" ")
      : "",
    align: sanitizeAlign(raw.align, type),
    fontSize,
    paddingY,
    locked: raw.locked === true,
    innerBlocks,
    gallery: type === "gallery" ? sanitizeGallery(raw.gallery) : [],
    tableRows: type === "table" ? sanitizeTable(raw.tableRows) : [],
  };
}

export function sanitizeBlockList(input: unknown, depth = 0): PageBlock[] {
  if (!Array.isArray(input)) return [];
  const limit = depth === 0 ? MAX_BLOCKS : MAX_INNER_BLOCKS;
  return input
    .map((item) => sanitizeBlock(item, depth))
    .filter((item): item is PageBlock => Boolean(item))
    .slice(0, limit);
}

export function sanitizePageBlocks(input: unknown): PageBlocksMap {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: PageBlocksMap = {};
  for (const [rawKey, rawValue] of Object.entries(input as Record<string, unknown>)) {
    if (Object.keys(out).length >= MAX_PAGES) break;
    if (!PAGE_ID.test(rawKey) || rawKey.includes("__proto__") || rawKey.includes("prototype") || rawKey.includes("constructor")) {
      continue;
    }
    if (!Array.isArray(rawValue)) continue;
    const blocks = sanitizeBlockList(rawValue);
    if (blocks.length > 0) out[rawKey] = blocks;
  }
  return out;
}

export function newBlockId() {
  return `b${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 40);
}

export function blockHasContent(block: PageBlock): boolean {
  return Boolean(
    block.heading.trim() ||
      block.text.trim() ||
      block.image ||
      block.question.trim() ||
      block.answer.trim() ||
      block.label.trim() ||
      block.href.trim() ||
      block.gallery.length > 0 ||
      block.tableRows.some((row) => row.some((cell) => cell.trim())) ||
      block.innerBlocks.some((child) => blockHasContent(child)) ||
      block.type === "separator" ||
      block.type === "spacer" ||
      block.type === "group",
  );
}

export function listItems(text: string) {
  return text
    .split(/\n+/)
    .map((item) => item.replace(/^[-*]\s+/, "").trim())
    .filter(Boolean);
}

export function walkBlocks(blocks: PageBlock[], visit: (block: PageBlock, depth: number) => void, depth = 0) {
  for (const block of blocks) {
    visit(block, depth);
    if (block.innerBlocks.length > 0) walkBlocks(block.innerBlocks, visit, depth + 1);
  }
}

export function findBlock(blocks: PageBlock[], id: string): PageBlock | null {
  for (const block of blocks) {
    if (block.id === id) return block;
    const nested = findBlock(block.innerBlocks, id);
    if (nested) return nested;
  }
  return null;
}

export function findParentId(blocks: PageBlock[], id: string, parentId = ""): string | null {
  for (const block of blocks) {
    if (block.id === id) return parentId;
    const nested = findParentId(block.innerBlocks, id, block.id);
    if (nested !== null) return nested;
  }
  return null;
}

export function mapBlockTree(blocks: PageBlock[], mapper: (block: PageBlock) => PageBlock): PageBlock[] {
  return blocks.map((block) => {
    const next = mapper(block);
    return { ...next, innerBlocks: mapBlockTree(next.innerBlocks ?? [], mapper) };
  });
}

export function updateBlockInTree(blocks: PageBlock[], id: string, partial: Partial<PageBlock>): PageBlock[] {
  return blocks.map((block) => {
    if (block.id === id) return { ...block, ...partial, innerBlocks: partial.innerBlocks ?? block.innerBlocks };
    if (block.innerBlocks.length === 0) return block;
    return { ...block, innerBlocks: updateBlockInTree(block.innerBlocks, id, partial) };
  });
}

export function removeBlockFromTree(blocks: PageBlock[], id: string): PageBlock[] {
  return blocks
    .filter((block) => block.id !== id)
    .map((block) => ({ ...block, innerBlocks: removeBlockFromTree(block.innerBlocks, id) }));
}

export function insertBlocksInTree(blocks: PageBlock[], nextBlocks: PageBlock[], parentId: string, at: number | null): PageBlock[] {
  if (!parentId) {
    const next = [...blocks];
    const index = at == null ? next.length : Math.max(0, Math.min(next.length, at));
    next.splice(index, 0, ...nextBlocks);
    return next;
  }
  return blocks.map((block) => {
    if (block.id === parentId && isContainerType(block.type)) {
      const inner = [...block.innerBlocks];
      const index = at == null ? inner.length : Math.max(0, Math.min(inner.length, at));
      inner.splice(index, 0, ...nextBlocks);
      return { ...block, innerBlocks: inner.slice(0, MAX_INNER_BLOCKS) };
    }
    return { ...block, innerBlocks: insertBlocksInTree(block.innerBlocks, nextBlocks, parentId, at) };
  });
}

export function moveBlockInTree(blocks: PageBlock[], id: string, direction: number): PageBlock[] {
  const index = blocks.findIndex((block) => block.id === id);
  if (index >= 0) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length || blocks[index]?.locked) return blocks;
    const next = [...blocks];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    return next;
  }
  return blocks.map((block) => ({ ...block, innerBlocks: moveBlockInTree(block.innerBlocks, id, direction) }));
}

export function collectBlockEmbedValues(blocks: PageBlock[]): string[] {
  const values: string[] = [];
  walkBlocks(blocks, (block) => {
    values.push(block.text, block.href, block.answer, block.heading);
  });
  return values;
}

function patternContent(source: PageBlock, target: PageBlock): PageBlock {
  return {
    ...target,
    type: source.type,
    heading: source.heading,
    text: source.text,
    image: source.image,
    imageAlt: source.imageAlt,
    href: source.href,
    label: source.label,
    question: source.question,
    answer: source.answer,
    columns: source.columns,
    split: source.split,
    span: source.span,
    background: source.background,
    layout: source.layout,
    imageOn: source.imageOn,
    imageSide: source.imageSide,
    align: source.align,
    fontSize: source.fontSize,
    paddingY: source.paddingY,
    gallery: source.gallery,
    tableRows: source.tableRows,
    innerBlocks: source.innerBlocks,
    buttonStyle: source.buttonStyle,
    buttonColor: source.buttonColor,
    buttonRadius: source.buttonRadius,
  };
}

export function applyPatternToBlocks(blocks: PageBlock[], patternId: string, patternBlocks: PageBlock[]): PageBlock[] {
  return blocks.map((block) => {
    const inner = applyPatternToBlocks(block.innerBlocks, patternId, patternBlocks);
    if (block.patternId !== patternId) return { ...block, innerBlocks: inner };
    if (block.type === "group" && patternBlocks.length > 0) {
      return { ...block, innerBlocks: cloneBlocks(patternBlocks) };
    }
    const source = patternBlocks[0];
    if (!source) return { ...block, innerBlocks: inner };
    return { ...patternContent(source, block), innerBlocks: source.innerBlocks.length > 0 ? cloneBlocks(source.innerBlocks) : inner };
  });
}

export function resolveSyncedBlocks(blocks: PageBlock[], patterns: PatternLike[]): PageBlock[] {
  return blocks.map((block) => {
    const inner = resolveSyncedBlocks(block.innerBlocks, patterns);
    if (!block.patternId) return { ...block, innerBlocks: inner };
    const pattern = patterns.find((item) => item.id === block.patternId);
    if (!pattern || pattern.blocks.length === 0) return { ...block, innerBlocks: inner };
    if (block.type === "group") {
      return { ...block, innerBlocks: pattern.blocks.map((item, index) => ({ ...item, id: inner[index]?.id || item.id })) };
    }
    const source = pattern.blocks[0];
    return { ...patternContent(source, block), innerBlocks: resolveSyncedBlocks(source.innerBlocks, patterns) };
  });
}

export function cloneBlocks(blocks: PageBlock[]): PageBlock[] {
  return blocks.map((block) => ({
    ...block,
    id: newBlockId(),
    innerBlocks: cloneBlocks(block.innerBlocks ?? []),
    gallery: (block.gallery ?? []).map((item) => ({ ...item })),
    tableRows: (block.tableRows ?? []).map((row) => [...row]),
  }));
}

export function syncedInsertBlocks(pattern: PatternLike): PageBlock[] {
  if (pattern.blocks.length === 1 && pattern.blocks[0]) {
    const copy = cloneBlocks(pattern.blocks)[0];
    return [{ ...copy, patternId: pattern.id }];
  }
  const group = emptyPageBlock("group", newBlockId());
  return [{ ...group, heading: pattern.name, patternId: pattern.id, innerBlocks: cloneBlocks(pattern.blocks) }];
}
