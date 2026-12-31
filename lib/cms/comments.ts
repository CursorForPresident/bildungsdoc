export type CommentBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type CommentViewport = {
  width: number;
  height: number;
};

export type VisualComment = {
  id: string;
  text: string;
  resolved: boolean;
  createdAt: string;
  route: string;
  elementPath: string;
  selectedText: string;
  box: CommentBox | null;
  viewport: CommentViewport;
};

export type CommentsFile = {
  items: VisualComment[];
  revision: number;
  updatedAt: string;
};

export const COMMENT_JUMP_KEY = "bd_comment_jump";

const MAX_COMMENTS = 500;
const MAX_TEXT = 4000;
const MAX_PATH = 800;
const MAX_SELECTED = 800;
const MAX_ROUTE = 300;

function cleanId(value: unknown) {
  if (typeof value !== "string") return "";
  const id = value.trim().slice(0, 40);
  return /^[a-zA-Z0-9_-]+$/.test(id) ? id : "";
}

function cleanRoute(value: unknown) {
  if (typeof value !== "string") return "";
  const route = value.trim().slice(0, MAX_ROUTE);
  if (!route.startsWith("/") || route.startsWith("//") || route.includes("://")) return "";
  return route.split("#")[0] || "/";
}

function cleanNumber(value: unknown, fallback = 0) {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.round(n * 100) / 100;
}

function sanitizeBox(value: unknown): CommentBox | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const width = Math.max(0, cleanNumber(raw.width));
  const height = Math.max(0, cleanNumber(raw.height));
  if (width < 1 && height < 1) return null;
  return {
    x: cleanNumber(raw.x),
    y: cleanNumber(raw.y),
    width,
    height,
  };
}

function sanitizeViewport(value: unknown): CommentViewport {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { width: 0, height: 0 };
  const raw = value as Record<string, unknown>;
  return {
    width: Math.max(0, Math.round(cleanNumber(raw.width))),
    height: Math.max(0, Math.round(cleanNumber(raw.height))),
  };
}

export function newCommentId() {
  return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 40);
}

export function sanitizeComment(input: unknown, fallbackId = ""): VisualComment | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const raw = input as Record<string, unknown>;
  const id = cleanId(raw.id) || cleanId(fallbackId);
  const text = typeof raw.text === "string" ? raw.text.trim().slice(0, MAX_TEXT) : "";
  const route = cleanRoute(raw.route) || "/";
  if (!id || !text) return null;
  return {
    id,
    text,
    resolved: raw.resolved === true,
    createdAt: typeof raw.createdAt === "string" && raw.createdAt ? raw.createdAt.slice(0, 40) : new Date().toISOString(),
    route,
    elementPath: typeof raw.elementPath === "string" ? raw.elementPath.trim().slice(0, MAX_PATH) : "",
    selectedText: typeof raw.selectedText === "string" ? raw.selectedText.trim().slice(0, MAX_SELECTED) : "",
    box: sanitizeBox(raw.box),
    viewport: sanitizeViewport(raw.viewport),
  };
}

export function sanitizeCommentsFile(input: unknown): CommentsFile {
  const items: VisualComment[] = [];
  const seen = new Set<string>();
  const source =
    input && typeof input === "object" && !Array.isArray(input) && Array.isArray((input as CommentsFile).items)
      ? (input as CommentsFile).items
      : Array.isArray(input)
        ? input
        : [];
  for (const item of source) {
    if (items.length >= MAX_COMMENTS) break;
    const clean = sanitizeComment(item);
    if (!clean || seen.has(clean.id)) continue;
    seen.add(clean.id);
    items.push(clean);
  }
  const raw = input && typeof input === "object" && !Array.isArray(input) ? (input as Record<string, unknown>) : {};
  const revision = typeof raw.revision === "number" && Number.isFinite(raw.revision) ? Math.max(0, Math.round(raw.revision)) : 0;
  const updatedAt = typeof raw.updatedAt === "string" ? raw.updatedAt.slice(0, 40) : "";
  return { items, revision, updatedAt };
}

export function newestCommentTime(file: CommentsFile) {
  return file.items.reduce((latest, item) => (item.createdAt > latest ? item.createdAt : latest), file.updatedAt || "");
}

export function pickCommentsFile(candidates: unknown[]): CommentsFile {
  const files = candidates.map((candidate) => sanitizeCommentsFile(candidate));
  if (!files.length) return { items: [], revision: 0, updatedAt: "" };
  const newest = files.reduce((best, file) => {
    if (file.updatedAt !== best.updatedAt) return file.updatedAt > best.updatedAt ? file : best;
    if (file.revision !== best.revision) return file.revision > best.revision ? file : best;
    const fileTime = newestCommentTime(file);
    const bestTime = newestCommentTime(best);
    if (fileTime !== bestTime) return fileTime > bestTime ? file : best;
    return file.items.length < best.items.length ? file : best;
  });
  return newest;
}

export function commentsToMarkdown(items: VisualComment[], scope: "open" | "all") {
  const list = scope === "open" ? items.filter((item) => !item.resolved) : items;
  const openCount = items.filter((item) => !item.resolved).length;
  const lines = [
    `# bildungsdoc · cursor/bildungsdoc-redesign-a9c5`,
    "",
    `- Repo: \`bildungsdoc\``,
    `- Branch: \`cursor/bildungsdoc-redesign-a9c5\``,
    `- Stand/Scope: \`${scope}\``,
    `- Offene Punkte: ${openCount}`,
    "",
    "Setze die folgenden Kommentare direkt an den genannten Stellen um. Prüfe zuerst den zugehörigen `data-cms-key` / die Komponente, ändere nur Nötiges, halte `tsc`/`lint`/`build` grün und deploye nicht ohne `LIVE`.",
    "",
  ];
  for (const item of list) {
    const box = item.box
      ? `${item.box.x}, ${item.box.y}, ${item.box.width}, ${item.box.height}`
      : "—";
    lines.push(`## ${item.resolved ? "[x]" : "[ ]"} \`${item.id}\` · ${item.createdAt}`);
    lines.push("");
    lines.push("**Ort:**");
    lines.push(`- Route: \`${item.route}\``);
    lines.push(`- Selector/Key: \`${item.elementPath || "(keine)"}\``);
    lines.push(`- Box: ${box} @ ${item.viewport.width}×${item.viewport.height}`);
    if (item.selectedText) lines.push(`- selectedText: ${item.selectedText}`);
    lines.push("");
    lines.push("**Aufgabe / Kommentar:**");
    lines.push("");
    lines.push(item.text);
    lines.push("");
  }
  return lines.join("\n");
}
