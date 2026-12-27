import { isAllowedStoredImage } from "@/lib/cms/public-safe";
import type { PageBlock } from "@/lib/cms/page-blocks";
import { defaultEvents, sanitizeEvents, type CmsEvent } from "@/lib/cms/events";

export const PAGE_STATUSES = ["draft", "scheduled", "published"] as const;
export type PageStatus = (typeof PAGE_STATUSES)[number];

export type CmsRedirect = {
  from: string;
  to: string;
  code: 301 | 308;
};

export type TrashItem = {
  id: string;
  kind: "page" | "block" | "faq" | "field";
  deletedAt: string;
  expiresAt: string;
  pageId: string;
  title: string;
  page?: unknown;
  blocks?: PageBlock[];
  block?: PageBlock;
  fieldKey?: string;
  faq?: {
    id: string;
    category: string;
    question: string;
    answer: string;
    source: "redaktion" | "ergaenzung";
    hidePart?: "question" | "praxis";
  };
};

export type SyncedPattern = {
  id: string;
  name: string;
  blocks: PageBlock[];
};

export type CmsVariable = {
  key: string;
  label: string;
  value: string;
};

export type CommentPin = {
  id: string;
  pageId: string;
  blockId: string;
  text: string;
  createdAt: string;
  resolved: boolean;
  x?: string;
  y?: string;
};

export type PageMeta = {
  status: PageStatus;
  scheduledAt: string;
  noindex: boolean;
};

export type DesignTokens = {
  colors: string[];
  fonts: string[];
};

export type EditLock = {
  holder: string;
  label: string;
  until: string;
};

export type CmsStudio = {
  trash: TrashItem[];
  redirects: CmsRedirect[];
  patterns: SyncedPattern[];
  variables: CmsVariable[];
  comments: CommentPin[];
  pageMeta: Record<string, PageMeta>;
  mediaAlts: Record<string, string>;
  mediaMap: Record<string, string>;
  tokens: DesignTokens;
  lock: EditLock | null;
  approvedEmbeds: string[];
  events: CmsEvent[];
  hiddenFields: string[];
};

export const TRASH_DAYS = 30;
export const DEFAULT_TOKEN_COLORS = ["#0A0A0A", "#595959", "#FFFFFF", "#F5F5F5", "#111111"];
function isBlockedAccent(value: string) {
  const hex = value.trim().toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(hex)) return false;
  return Number.parseInt(hex.slice(1, 3), 16) === 39 && Number.parseInt(hex.slice(3, 5), 16) === 135 && Number.parseInt(hex.slice(5, 7), 16) === 203;
}

const PATH = /^\/[a-zA-Z0-9/_-]{0,120}$/;
const VAR_KEY = /^[a-z][a-z0-9_]{1,31}$/;
const ID = /^[a-zA-Z0-9_-]{6,40}$/;
const PAGE_ID = /^[a-zA-Z0-9._-]{1,80}$/;

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").trim().slice(0, max);
}

function cleanPath(value: unknown) {
  const raw = cleanText(value, 140);
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("://") || raw.includes("\\")) return "";
  const path = raw.replace(/\/+$/, "") || "/";
  if (path !== "/" && !PATH.test(path)) return "";
  return path;
}

export function emptyStudio(): CmsStudio {
  return {
    trash: [],
    redirects: [],
    patterns: [],
    variables: defaultVariables(),
    comments: [],
    pageMeta: {},
    mediaAlts: {},
    mediaMap: {},
    tokens: { colors: [...DEFAULT_TOKEN_COLORS], fonts: [] },
    lock: null,
    approvedEmbeds: [],
    events: defaultEvents(),
    hiddenFields: [],
  };
}

export function defaultVariables(): CmsVariable[] {
  return [
    { key: "hours", label: "Öffnungszeiten", value: "Mo–Fr 10:00–20:00 Uhr, Sa 09:30–16:00 Uhr" },
    { key: "phone", label: "Telefon", value: "0351 – 25 43 405" },
    { key: "email", label: "E-Mail", value: "info@bildungsdoc.de" },
    { key: "address", label: "Adresse", value: "Blasewitzer Straße 41, 01307 Dresden" },
  ];
}

export function trashExpiry(from = new Date()) {
  return new Date(from.getTime() + TRASH_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

export function isTrashExpired(item: TrashItem, now = Date.now()) {
  const exp = Date.parse(item.expiresAt);
  return Number.isFinite(exp) && exp <= now;
}

function sanitizeRedirect(input: unknown): CmsRedirect | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const from = cleanPath(raw.from);
  const to = cleanPath(raw.to);
  const code = raw.code === 308 ? 308 : raw.code === 301 ? 301 : null;
  if (!from || !to || !code || from === to) return null;
  if (from.startsWith("/admin") || from.startsWith("/api")) return null;
  return { from, to, code };
}

function sanitizeVariable(input: unknown): CmsVariable | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const key = cleanText(raw.key, 32).toLowerCase();
  if (!VAR_KEY.test(key)) return null;
  return {
    key,
    label: cleanText(raw.label, 80) || key,
    value: cleanText(raw.value, 400),
  };
}

function sanitizeTrashFaq(input: unknown): TrashItem["faq"] {
  if (!input || typeof input !== "object") return undefined;
  const raw = input as Record<string, unknown>;
  const id = cleanText(raw.id, 40);
  const category = cleanText(raw.category, 40);
  const question = cleanText(raw.question, 240);
  const answer = cleanText(raw.answer, 4000);
  const source = raw.source === "redaktion" || raw.source === "ergaenzung" ? raw.source : null;
  if (!id || !category || question.length < 8 || answer.length < 8 || !source) return undefined;
  return {
    id,
    category,
    question,
    answer,
    source,
    hidePart: raw.hidePart === "praxis" || raw.hidePart === "question" ? raw.hidePart : undefined,
  };
}

function sanitizeComment(input: unknown): CommentPin | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const id = typeof raw.id === "string" && ID.test(raw.id) ? raw.id : null;
  const pageId = typeof raw.pageId === "string" && PAGE_ID.test(raw.pageId) ? raw.pageId : null;
  const blockId = typeof raw.blockId === "string" && ID.test(raw.blockId) ? raw.blockId : "";
  const text = cleanText(raw.text, 500);
  if (!id || !pageId || !text) return null;
  return {
    id,
    pageId,
    blockId,
    text,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 40) : new Date().toISOString(),
    resolved: raw.resolved === true,
    x: typeof raw.x === "string" ? String(Math.min(100, Math.max(0, Math.round(Number(raw.x) || 0)))) : undefined,
    y: typeof raw.y === "string" ? String(Math.min(100, Math.max(0, Math.round(Number(raw.y) || 0)))) : undefined,
  };
}

function sanitizeMeta(input: unknown): PageMeta | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const status = PAGE_STATUSES.includes(raw.status as PageStatus) ? (raw.status as PageStatus) : "draft";
  const scheduledAt = typeof raw.scheduledAt === "string" ? raw.scheduledAt.slice(0, 40) : "";
  return { status, scheduledAt, noindex: raw.noindex === true };
}

function sanitizeLock(input: unknown): EditLock | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const holder = cleanText(raw.holder, 80);
  const until = typeof raw.until === "string" ? raw.until : "";
  if (!holder || !until) return null;
  if (Date.parse(until) <= Date.now()) return null;
  return { holder, label: cleanText(raw.label, 40) || "Bearbeitung", until };
}

function sanitizeTokens(input: unknown): DesignTokens {
  const fallback = emptyStudio().tokens;
  if (!input || typeof input !== "object") return fallback;
  const raw = input as Record<string, unknown>;
  const colors = Array.isArray(raw.colors)
    ? raw.colors
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter((item) => /^#[0-9a-fA-F]{6}$/.test(item) && !isBlockedAccent(item))
        .slice(0, 12)
    : fallback.colors;
  return { colors: colors.length > 0 ? colors : fallback.colors, fonts: [] };
}

export function sanitizeStudio(input: unknown, sanitizeBlocks: (value: unknown) => PageBlock[]): CmsStudio {
  const empty = emptyStudio();
  if (!input || typeof input !== "object" || Array.isArray(input)) return empty;
  const raw = input as Record<string, unknown>;
  const now = Date.now();

  const trash: TrashItem[] = [];
  if (Array.isArray(raw.trash)) {
    for (const item of raw.trash) {
      if (trash.length >= 40) break;
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const id = typeof row.id === "string" && ID.test(row.id) ? row.id : null;
      const kind = row.kind === "page" || row.kind === "block" || row.kind === "faq" || row.kind === "field" ? row.kind : null;
      const pageId = typeof row.pageId === "string" && PAGE_ID.test(row.pageId) ? row.pageId : null;
      if (!id || !kind || !pageId) continue;
      const fieldKey = typeof row.fieldKey === "string" && /^[a-zA-Z0-9._-]{1,120}$/.test(row.fieldKey) ? row.fieldKey : undefined;
      if (kind === "field" && !fieldKey) continue;
      const deletedAt = typeof row.deletedAt === "string" ? row.deletedAt : new Date().toISOString();
      const expiresAt = typeof row.expiresAt === "string" ? row.expiresAt : trashExpiry(new Date(deletedAt));
      const next: TrashItem = {
        id,
        kind,
        deletedAt,
        expiresAt,
        pageId,
        title: cleanText(row.title, 160) || pageId,
        page: row.page,
        blocks: Array.isArray(row.blocks) ? sanitizeBlocks(row.blocks) : undefined,
        block: row.block && typeof row.block === "object" ? sanitizeBlocks([row.block])[0] : undefined,
        faq: sanitizeTrashFaq(row.faq),
        fieldKey,
      };
      if (isTrashExpired(next, now)) continue;
      trash.push(next);
    }
  }

  const redirects: CmsRedirect[] = [];
  const seenFrom = new Set<string>();
  if (Array.isArray(raw.redirects)) {
    for (const item of raw.redirects) {
      if (redirects.length >= 80) break;
      const rule = sanitizeRedirect(item);
      if (!rule || seenFrom.has(rule.from)) continue;
      seenFrom.add(rule.from);
      redirects.push(rule);
    }
  }

  const patterns: SyncedPattern[] = [];
  if (Array.isArray(raw.patterns)) {
    for (const item of raw.patterns) {
      if (patterns.length >= 20) break;
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const id = typeof row.id === "string" && ID.test(row.id) ? row.id : null;
      if (!id) continue;
      patterns.push({
        id,
        name: cleanText(row.name, 80) || "Muster",
        blocks: sanitizeBlocks(row.blocks).slice(0, 8),
      });
    }
  }

  const variables: CmsVariable[] = [];
  const seenKeys = new Set<string>();
  const sourceVars = Array.isArray(raw.variables) && raw.variables.length > 0 ? raw.variables : defaultVariables();
  for (const item of sourceVars) {
    if (variables.length >= 40) break;
    const variable = sanitizeVariable(item);
    if (!variable || seenKeys.has(variable.key)) continue;
    seenKeys.add(variable.key);
    variables.push(variable);
  }

  const comments: CommentPin[] = [];
  if (Array.isArray(raw.comments)) {
    for (const item of raw.comments) {
      if (comments.length >= 80) break;
      const pin = sanitizeComment(item);
      if (pin) comments.push(pin);
    }
  }

  const pageMeta: Record<string, PageMeta> = {};
  if (raw.pageMeta && typeof raw.pageMeta === "object" && !Array.isArray(raw.pageMeta)) {
    for (const [key, value] of Object.entries(raw.pageMeta as Record<string, unknown>)) {
      if (Object.keys(pageMeta).length >= 80) break;
      if (!PAGE_ID.test(key)) continue;
      const meta = sanitizeMeta(value);
      if (meta) pageMeta[key] = meta;
    }
  }

  const mediaAlts: Record<string, string> = {};
  if (raw.mediaAlts && typeof raw.mediaAlts === "object" && !Array.isArray(raw.mediaAlts)) {
    for (const [key, value] of Object.entries(raw.mediaAlts as Record<string, unknown>)) {
      if (Object.keys(mediaAlts).length >= 200) break;
      const url = cleanText(key, 500);
      const alt = cleanText(value, 180);
      if (!url || !alt || !isAllowedStoredImage(url)) continue;
      mediaAlts[url] = alt;
    }
  }

  const mediaMap: Record<string, string> = {};
  if (raw.mediaMap && typeof raw.mediaMap === "object" && !Array.isArray(raw.mediaMap)) {
    for (const [key, value] of Object.entries(raw.mediaMap as Record<string, unknown>)) {
      if (Object.keys(mediaMap).length >= 80) break;
      const from = cleanText(key, 500);
      const to = cleanText(value, 500);
      if (!from || !to || !isAllowedStoredImage(to)) continue;
      mediaMap[from] = to;
    }
  }

  const approvedEmbeds = Array.isArray(raw.approvedEmbeds)
    ? raw.approvedEmbeds.filter((item): item is string => typeof item === "string").map((item) => cleanText(item, 200)).filter(Boolean).slice(0, 40)
    : [];

  return {
    trash,
    redirects,
    patterns,
    variables,
    comments,
    pageMeta,
    mediaAlts,
    mediaMap,
    tokens: sanitizeTokens(raw.tokens),
    lock: sanitizeLock(raw.lock),
    approvedEmbeds,
    events: Array.isArray(raw.events) ? sanitizeEvents(raw.events) : defaultEvents(),
    hiddenFields: Array.isArray(raw.hiddenFields)
      ? [...new Set(raw.hiddenFields.filter((item): item is string => typeof item === "string" && /^[a-zA-Z0-9._-]{1,120}$/.test(item)))].slice(0, 2000)
      : [],
  };
}

export function findRedirect(studio: CmsStudio | undefined, pathname: string) {
  const path = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  return (studio?.redirects ?? []).find((rule) => rule.from === path) ?? null;
}

export function newStudioId() {
  return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 40);
}
