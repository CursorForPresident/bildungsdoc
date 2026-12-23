import { isAllowedStoredImage } from "@/lib/cms/public-safe";

export const PAGE_BLOCK_TYPES = ["text", "headingText", "quote", "imageText", "faqLink"] as const;
export type PageBlockType = (typeof PAGE_BLOCK_TYPES)[number];
export type BlockColumns = 1 | 2 | 3;
export type BlockSplit = 50 | 66 | 33 | 100;
export type BlockBackground = "white" | "muted" | "dark";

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
};

export type PageBlocksMap = Record<string, PageBlock[]>;

const MAX_PAGES = 80;
const MAX_BLOCKS = 30;
const PAGE_ID = /^[a-zA-Z0-9._-]{1,80}$/;
const BLOCK_ID = /^[a-zA-Z0-9_-]{6,40}$/;

export function pageIdFromPath(pathname: string) {
  const clean = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (clean === "/") return "home";
  return clean
    .replace(/^\//, "")
    .replace(/\//g, ".")
    .replace(/[^a-zA-Z0-9._-]/g, "")
    .slice(0, 80);
}

export function emptyPageBlock(type: PageBlockType, id: string): PageBlock {
  return {
    id,
    type,
    heading: type === "headingText" || type === "imageText" ? "Neue Überschrift" : "",
    text: type === "text" || type === "headingText" || type === "imageText" ? "Neuer Text." : "",
    image: "",
    imageAlt: "",
    href: type === "faqLink" ? "/kontakt" : "",
    label: type === "faqLink" ? "Mehr erfahren" : "",
    question: type === "faqLink" ? "Neue Frage" : "",
    answer: type === "faqLink" ? "Neue Antwort." : "",
    hidden: false,
    columns: 1,
    split: 50,
    span: 12,
    background: "white",
    patternId: "",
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

export function sanitizeBlock(input: unknown): PageBlock | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const type = PAGE_BLOCK_TYPES.includes(raw.type as PageBlockType) ? (raw.type as PageBlockType) : null;
  const id = typeof raw.id === "string" && BLOCK_ID.test(raw.id) ? raw.id : null;
  if (!type || !id) return null;
  const image = cleanText(raw.image, 500);
  const patternId = typeof raw.patternId === "string" && BLOCK_ID.test(raw.patternId) ? raw.patternId : "";
  return {
    id,
    type,
    heading: cleanText(raw.heading, 240),
    text: cleanText(raw.text, 4000),
    image: image && isAllowedStoredImage(image) ? image : "",
    imageAlt: cleanText(raw.imageAlt, 180),
    href: cleanPublicHref(raw.href),
    label: cleanText(raw.label, 120),
    question: cleanText(raw.question, 240),
    answer: cleanText(raw.answer, 4000),
    hidden: raw.hidden === true,
    columns: sanitizeColumns(raw.columns),
    split: sanitizeSplit(raw.split),
    span: sanitizeSpan(raw.span),
    background: sanitizeBackground(raw.background),
    patternId,
  };
}

export function sanitizeBlockList(input: unknown): PageBlock[] {
  if (!Array.isArray(input)) return [];
  return input.map(sanitizeBlock).filter((item): item is PageBlock => Boolean(item)).slice(0, MAX_BLOCKS);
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

export function blockHasContent(block: PageBlock) {
  return Boolean(
    block.heading.trim() ||
      block.text.trim() ||
      block.image ||
      block.question.trim() ||
      block.answer.trim() ||
      block.label.trim(),
  );
}

export function applyPatternToBlocks(blocks: PageBlock[], patternId: string, patternBlocks: PageBlock[]) {
  return blocks.map((block) => {
    if (block.patternId !== patternId) return block;
    const source = patternBlocks[0];
    if (!source) return block;
    return {
      ...block,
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
    };
  });
}
