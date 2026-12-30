import { isBlobImage, isLocalUpload, isPexelsImage } from "@/lib/cms/public-safe";
import { promises as fs } from "node:fs";
import path from "node:path";
import { readCmsJson, writeCmsJson } from "@/lib/durable-json";
import { blogPhotoFor } from "@/lib/photos";

export type BlogBlock =
  | { kind: "heading"; text: string }
  | { kind: "text"; text: string }
  | { kind: "image"; url: string; caption: string }
  | { kind: "link"; label: string; href: string }
  | { kind: "video"; href: string };

export type BlogPost = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  date: string;
  image: string;
  paragraphs: string[];
  blocks: BlogBlock[];
  published: boolean;
  noindex: boolean;
};

export type BlogSummary = Omit<BlogPost, "paragraphs" | "blocks">;

type BlogIndex = { posts: BlogSummary[]; deleted: string[]; updatedAt?: string };

async function readRepoJson<T>(name: string): Promise<T | null> {
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "data", name), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function readBlogJson<T>(name: string): Promise<T | null> {
  const stored = await readCmsJson<T>(name);
  if (stored) return stored;
  return readRepoJson<T>(name);
}

let seedCache: BlogPost[] | null = null;
let summaryCache: BlogSummary[] | null = null;

export { formatBlogDate } from "@/lib/blog-format";

function decodeEntities(value: string) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, digits: string) => {
      const code = Number(digits);
      return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
    });
}

function decodeHref(value: string) {
  const raw = value.replace(/^url:/i, "").split("|")[0] ?? "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function markdownLink(label: string, href: string) {
  const text = label.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim() || href;
  return ` [${text}](${decodeHref(href)}) `;
}

function keepLinks(value: string) {
  return value
    .replace(/<a\s+[^>]*href=["'”]([^"'”]+)["'”][^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, label: string) => markdownLink(label, href))
    .replace(/\[vc_btn[^\]]*title=["'”]([^"'”]+)["'”][^\]]*link=["'”]([^"'”]+)["'”][^\]]*\]/gi, (_, title: string, link: string) => markdownLink(title, link))
    .replace(/\[vc_btn[^\]]*link=["'”]([^"'”]+)["'”][^\]]*title=["'”]([^"'”]+)["'”][^\]]*\]/gi, (_, link: string, title: string) => markdownLink(title, link));
}

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return decodeEntities(keepLinks(value).replace(/<[^>]*>/g, "").replace(/\u0000/g, "")).trim().slice(0, max);
}

function isPublicBlogImage(src: string) {
  return isPexelsImage(src) || isBlobImage(src) || isLocalUpload(src);
}

function isTrashedSlug(slug: string) {
  return slug.includes("trashed");
}

const ON_TOPIC_CATEGORIES = new Set(["Ausland", "Persönlichkeit", "Berufsorientierung", "Sprachen"]);
const ON_TOPIC_TEXT =
  /(ausland|austausch|sprachreise|high[\s-]?school|work\s*&\s*travel|work and travel|au[\s-]?pair|praktikum|freiwillig|persönlichkeit|berufsorient|bildungsdoc|gastfamilie)/i;

export function isPublicBlogPost(post: { published: boolean; title: string; summary?: string; category?: string }) {
  if (!post.published) return false;
  if (/^(Abnahme Blog|CMS Pruefung Blog)/i.test(post.title)) return false;
  if (ON_TOPIC_CATEGORIES.has(post.category ?? "")) return true;
  return ON_TOPIC_TEXT.test(`${post.title} ${post.summary ?? ""} ${post.category ?? ""}`);
}

function cleanImage(value: unknown) {
  const text = clean(value, 500);
  if (!text) return "";
  if (isLocalUpload(text)) return text;
  try {
    const url = new URL(text);
    if (url.protocol === "https:") return text;
  } catch {
    return "";
  }
  return "";
}

function withPublicImage(post: BlogPost): BlogPost {
  const image = isPublicBlogImage(post.image) ? post.image : blogPhotoFor(post.slug).src;
  const blocks = post.blocks.map((block) =>
    block.kind === "image" && !isPublicBlogImage(block.url) ? { ...block, url: blogPhotoFor(post.slug).src } : block,
  );
  return { ...post, image, blocks };
}

function cleanHref(value: unknown) {
  const text = clean(value, 500);
  if (text.startsWith("/") && !text.startsWith("//")) return text;
  try {
    const url = new URL(text);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
  } catch {
    return "";
  }
  return "";
}

function cleanBlock(input: unknown): BlogBlock | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as { kind?: string; text?: string; url?: string; caption?: string; label?: string; href?: string };
  if (raw.kind === "image") {
    const url = cleanImage(raw.url);
    if (!url) return null;
    return { kind: "image", url, caption: clean(raw.caption, 180) };
  }
  if (raw.kind === "link") {
    const href = cleanHref(decodeHref(String(raw.href ?? "")));
    const label = clean(raw.label, 220);
    if (!href || !label) return null;
    return { kind: "link", label, href };
  }
  if (raw.kind === "video") {
    const href = cleanHref(raw.href);
    if (!href) return null;
    return { kind: "video", href };
  }
  if (raw.kind === "heading") {
    const text = clean(raw.text, 240);
    if (!text) return null;
    return { kind: "heading", text };
  }
  const text = clean(raw.text, 24000);
  if (!text) return null;
  return { kind: "text", text };
}

export function sanitizePost(input: unknown): BlogPost | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Partial<BlogPost>;
  const slug = clean(raw.slug, 80).toLowerCase().replace(/[^a-z0-9-]/g, "");
  const title = clean(raw.title, 180);
  if (slug.length < 3 || !title) return null;
  const fromBlocks = Array.isArray(raw.blocks) ? raw.blocks.map(cleanBlock).filter((block): block is BlogBlock => Boolean(block)) : [];
  const fromParagraphs = Array.isArray(raw.paragraphs)
    ? raw.paragraphs.map((item) => clean(item, 4000)).filter(Boolean).map((text) => ({ kind: "text" as const, text }))
    : [];
  const blocks = (fromBlocks.length > 0 ? fromBlocks : fromParagraphs).slice(0, 80);
  const paragraphs = blocks.filter((block) => block.kind === "text").map((block) => block.text);
  return {
    slug,
    title,
    summary: clean(raw.summary, 400),
    category: clean(raw.category, 40) || "Allgemein",
    date: /^\d{4}-\d{2}-\d{2}$/.test(clean(raw.date, 10)) ? clean(raw.date, 10) : new Date().toISOString().slice(0, 10),
    image: cleanImage(raw.image),
    paragraphs,
    blocks,
    published: raw.published !== false,
    noindex: raw.noindex === true,
  };
}

function sanitizePublicPost(input: unknown): BlogPost | null {
  const post = sanitizePost(input);
  return post ? withPublicImage(post) : null;
}

function toSummary(post: BlogPost): BlogSummary {
  return {
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    category: post.category,
    date: post.date,
    image: post.image,
    published: post.published,
    noindex: post.noindex,
  };
}

async function readSummarySeed(): Promise<BlogSummary[]> {
  if (summaryCache) return summaryCache;
  const parsed = await readBlogJson<unknown>("blog-summaries.json");
  if (Array.isArray(parsed)) {
    summaryCache = parsed
      .map((item) => sanitizePublicPost({ ...(item as Record<string, unknown>), blocks: [], paragraphs: [] }))
      .filter((post): post is BlogPost => Boolean(post))
      .map(toSummary);
    return summaryCache;
  }
  const seed = await readSeed();
  summaryCache = seed.map(toSummary);
  return summaryCache;
}

async function readSeed(): Promise<BlogPost[]> {
  if (seedCache) return seedCache;
  const parsed = await readBlogJson<unknown>("blog.json");
  seedCache = Array.isArray(parsed) ? parsed.map(sanitizePublicPost).filter((post): post is BlogPost => Boolean(post)) : [];
  return seedCache;
}

async function readIndex(): Promise<BlogIndex> {
  const parsed = await readBlogJson<{ posts?: unknown; deleted?: unknown; updatedAt?: unknown }>("blog-index.json");
  const posts = Array.isArray(parsed?.posts)
    ? parsed.posts
        .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
        .map((item) => sanitizePublicPost({ ...item, blocks: [], paragraphs: [] }))
        .filter((post): post is BlogPost => Boolean(post))
        .map(toSummary)
    : [];
  const deleted = Array.isArray(parsed?.deleted)
    ? parsed.deleted
        .map((item) => clean(item, 80).toLowerCase().replace(/[^a-z0-9-]/g, ""))
        .filter((item) => item.length >= 3)
    : [];
  return { posts, deleted };
}

export async function readPublicPostList(): Promise<BlogSummary[]> {
  return (await readPostList()).filter((post) => isPublicBlogPost(post) && !post.noindex);
}

export async function readPostList(): Promise<BlogSummary[]> {
  const [seed, index] = await Promise.all([readSummarySeed(), readIndex()]);
  const deleted = new Set(index.deleted);
  const merged = new Map<string, BlogSummary>();
  for (const post of seed) {
    if (!deleted.has(post.slug)) merged.set(post.slug, post);
  }
  for (const post of index.posts) {
    if (deleted.has(post.slug)) continue;
    const cleanPost = sanitizePublicPost({ ...post, blocks: [], paragraphs: [] });
    if (cleanPost) merged.set(post.slug, toSummary(cleanPost));
  }
  return [...merged.values()]
    .filter((post) => !isTrashedSlug(post.slug))
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export async function readPost(slug: string): Promise<BlogPost | null> {
  const safe = clean(slug, 80).toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (safe.length < 3 || isTrashedSlug(safe) || slug.toLowerCase().includes("trashed")) return null;
  const index = await readIndex();
  if (index.deleted.includes(safe)) return null;
  if (index.posts.some((item) => item.slug === safe)) {
    return sanitizePublicPost(await readBlogJson(`blog-posts/${safe}.json`));
  }
  return (await readSeed()).find((item) => item.slug === safe) ?? null;
}

export async function savePost(input: unknown) {
  const post = sanitizePost(input);
  if (!post) return null;
  const index = await readIndex();
  const next: BlogIndex = {
    posts: [toSummary(post), ...index.posts.filter((item) => item.slug !== post.slug)],
    deleted: index.deleted.filter((item) => item !== post.slug),
    updatedAt: new Date().toISOString(),
  };
  await writeCmsJson(`blog-posts/${post.slug}.json`, { ...post, updatedAt: next.updatedAt });
  await writeCmsJson("blog-index.json", next);
  return post;
}

export async function deletePost(slug: string) {
  const safe = clean(slug, 80).toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (safe.length < 3) return;
  const index = await readIndex();
  const next: BlogIndex = {
    posts: index.posts.filter((item) => item.slug !== safe),
    deleted: index.deleted.includes(safe) ? index.deleted : [...index.deleted, safe],
    updatedAt: new Date().toISOString(),
  };
  await writeCmsJson("blog-index.json", next);
}
