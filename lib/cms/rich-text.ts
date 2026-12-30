const TAG = /<\/?([a-zA-Z0-9]+)([^>]*)>/g;

function cleanHref(value: string) {
  const raw = value.replace(/<[^>]*>/g, "").trim().slice(0, 300);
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

function decodeEntities(value: string) {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function escapeText(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function hrefFromAttrs(attrs: string) {
  const match = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  return cleanHref(decodeEntities(match?.[1] || match?.[2] || match?.[3] || ""));
}

export function sanitizeRichText(value: string, max = 32_000) {
  const source = decodeEntities(value.replace(/\u0000/g, "")).slice(0, max);
  let out = "";
  let last = 0;
  let strong = 0;
  let link = 0;
  TAG.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TAG.exec(source))) {
    out += escapeText(source.slice(last, match.index));
    last = match.index + match[0].length;
    const name = match[1].toLowerCase();
    const closing = match[0].startsWith("</");
    if (name === "br") {
      out += "\n";
      continue;
    }
    if (name === "div" || name === "p" || name === "li" || name === "h1" || name === "h2" || name === "h3") {
      if (closing) {
        if (out && !out.endsWith("\n")) out += "\n";
      } else if (out && !out.endsWith("\n")) {
        out += "\n";
      }
      continue;
    }
    if (name === "strong" || name === "b") {
      if (closing) {
        if (strong > 0) {
          out += "</strong>";
          strong -= 1;
        }
      } else if (strong === 0) {
        out += "<strong>";
        strong += 1;
      }
      continue;
    }
    if (name === "a") {
      if (closing) {
        if (link > 0) {
          out += "</a>";
          link -= 1;
        }
        continue;
      }
      const href = hrefFromAttrs(match[2] || "");
      if (!href || link > 0) continue;
      const external = href.startsWith("https:");
      out += external ? `<a href="${href}" rel="noopener noreferrer">` : `<a href="${href}">`;
      link += 1;
    }
  }
  out += escapeText(source.slice(last));
  if (link > 0) out += "</a>";
  if (strong > 0) out += "</strong>";
  return out.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

export function richTextHtml(value: string) {
  return sanitizeRichText(value).replace(/\n/g, "<br>");
}

export function richTextPlain(value: string) {
  return sanitizeRichText(value)
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"');
}

export function wrapSelection(value: string, start: number, end: number, before: string, after: string) {
  const from = Math.max(0, Math.min(start, end, value.length));
  const to = Math.max(0, Math.min(Math.max(start, end), value.length));
  if (from === to) return value;
  return `${value.slice(0, from)}${before}${value.slice(from, to)}${after}${value.slice(to)}`;
}

export type RichNode =
  | { type: "text"; value: string }
  | { type: "br" }
  | { type: "strong"; children: RichNode[] }
  | { type: "link"; href: string; children: RichNode[] };

export function parseRichText(value: string): RichNode[] {
  const clean = sanitizeRichText(value);
  const nodes: RichNode[] = [];
  const stack: Array<{ type: "root" | "strong" | "link"; href?: string; children: RichNode[] }> = [
    { type: "root", children: nodes },
  ];
  const pushText = (text: string) => {
    if (!text) return;
    const parts = decodeEntities(text).split("\n");
    parts.forEach((part, index) => {
      if (part) stack[stack.length - 1]?.children.push({ type: "text", value: part });
      if (index < parts.length - 1) stack[stack.length - 1]?.children.push({ type: "br" });
    });
  };
  let last = 0;
  TAG.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TAG.exec(clean))) {
    pushText(clean.slice(last, match.index));
    last = match.index + match[0].length;
    const name = match[1].toLowerCase();
    const closing = match[0].startsWith("</");
    if (name === "strong") {
      if (closing) {
        if (stack[stack.length - 1]?.type === "strong") stack.pop();
      } else {
        const node: RichNode = { type: "strong", children: [] };
        stack[stack.length - 1]?.children.push(node);
        stack.push({ type: "strong", children: node.children });
      }
      continue;
    }
    if (name === "a") {
      if (closing) {
        if (stack[stack.length - 1]?.type === "link") stack.pop();
      } else {
        const href = hrefFromAttrs(match[2] || "");
        if (!href) continue;
        const node: RichNode = { type: "link", href, children: [] };
        stack[stack.length - 1]?.children.push(node);
        stack.push({ type: "link", href, children: node.children });
      }
    }
  }
  pushText(clean.slice(last));
  return nodes;
}
