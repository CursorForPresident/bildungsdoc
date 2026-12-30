import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";

const URL_RE = /(https?:\/\/[^\s<>"'”]+|(?<![\wÄÖÜäöüß/])\/[a-z0-9][a-z0-9\-_]{1,}(?:\/[a-z0-9\-_]+)*)/gi;
const VIDEO_RE = /\[vc_video[^\]]*link=["'”]?(https?:\/\/[^"'”\s\]]+)["'”]?[^\]]*\]/gi;
const MARKDOWN_RE = /\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]+)\)/g;

function decodeHref(value: string) {
  const raw = value.replace(/^url:/i, "").split("|")[0] ?? "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function keptUrls(chunk: string) {
  const urls = chunk.match(/https?:\/\/[^\s"'<>\]”]+/g) ?? [];
  return urls.length > 0 ? ` ${urls.map(decodeHref).join(" ")} ` : " ";
}

export function cleanBlogText(value: string) {
  VIDEO_RE.lastIndex = 0;
  MARKDOWN_RE.lastIndex = 0;
  return value
    .replace(VIDEO_RE, " ")
    .replace(/\[vc_btn[^\]]*title=["'”]([^"'”]+)["'”][^\]]*link=["'”]([^"'”]+)["'”][^\]]*\]/gi, (_, title: string, link: string) => ` [${title}](${decodeHref(link)}) `)
    .replace(/\[vc_btn[^\]]*link=["'”]([^"'”]+)["'”][^\]]*title=["'”]([^"'”]+)["'”][^\]]*\]/gi, (_, link: string, title: string) => ` [${title}](${decodeHref(link)}) `)
    .replace(/\[\/?vc_[^\]]*\]/gi, keptUrls)
    .replace(/\[(?![^\]]+\]\()[a-z0-9_]+[^\]]*\]/gi, keptUrls)
    .replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&#8211;|&#8212;/g, "–")
    .replace(/&#038;|&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function splitBlogContent(value: string) {
  const parts: { kind: "text" | "video"; value: string }[] = [];
  let last = 0;
  VIDEO_RE.lastIndex = 0;
  for (const match of value.matchAll(VIDEO_RE)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ kind: "text", value: value.slice(last, index) });
    parts.push({ kind: "video", value: match[1] });
    last = index + match[0].length;
  }
  if (last < value.length) parts.push({ kind: "text", value: value.slice(last) });
  return parts.length > 0 ? parts : [{ kind: "text" as const, value }];
}

function isCta(label: string) {
  return /beratung|termin|kontakt|katalog|ansehen|buchen|mehr erfahren/i.test(label);
}

function normalizeHref(href: string) {
  const decoded = decodeHref(href.replace(/[),.;”"]+$/, ""));
  try {
    const url = new URL(decoded);
    if (url.hostname === "www.bildungsdoc.de" || url.hostname === "bildungsdoc.de") {
      const path = `${url.pathname}${url.search}${url.hash}` || "/";
      return path.length > 1 ? path.replace(/\/$/, "") : path;
    }
  } catch {
    if (decoded.startsWith("/") && decoded.length > 1) return decoded.replace(/\/$/, "");
    return decoded;
  }
  return decoded;
}

function linkLabel(href: string) {
  if (isCta(href)) return "Zum Link";
  if (href.startsWith("/")) {
    const slug = href.replace(/\/$/, "").split("/").filter(Boolean).pop() ?? href;
    return slug.replace(/-/g, " ");
  }
  return href.replace(/^https?:\/\//, "");
}

function RichAnchor({ href, label }: { href: string; label: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      className="underline underline-offset-2"
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {label}
    </a>
  );
}

export function BlogRichText({ text }: { text: string }) {
  const cleaned = cleanBlogText(text);
  if (!cleaned) return null;
  const markdownParts = cleaned.split(new RegExp(MARKDOWN_RE.source, MARKDOWN_RE.flags));
  const urlOnly = /^(https?:\/\/[^\s<>"'”]+|\/[a-z0-9][a-z0-9\-_]{1,}(?:\/[a-z0-9\-_]+)*)$/i.test(cleaned);
  const onlyUrl = markdownParts.length === 1 && urlOnly;

  if (onlyUrl) {
    const href = normalizeHref(cleaned);
    const external = href.startsWith("http");
    return (
      <p>
        <a
          href={href}
          className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-4 text-sm text-white"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          <EditableText cmsKey="blog.readMore" value="Weiterlesen" label="Blog Weiterlesen" as="span" />
        </a>
      </p>
    );
  }

  return (
    <p className="text-base leading-relaxed">
      {markdownParts.map((part, index) => {
        if (index % 3 === 1) {
          const href = normalizeHref(markdownParts[index + 1] ?? "");
          return <RichAnchor key={`md-${href}-${index}`} href={href} label={part} />;
        }
        if (index % 3 === 2) return null;
        const pieces = part.split(URL_RE);
        return (
          <span key={`text-${index}`}>
            {pieces.map((piece, pieceIndex) => {
              if (!/^https?:\/\//.test(piece) && !piece.startsWith("/")) {
                return <span key={`${piece.slice(0, 12)}-${pieceIndex}`}>{piece}</span>;
              }
              const href = normalizeHref(piece);
              const trailing = piece.slice(piece.replace(/[),.;”"]+$/, "").length);
              return (
                <span key={`${href}-${pieceIndex}`}>
                  <RichAnchor href={href} label={linkLabel(href)} />
                  {trailing}
                </span>
              );
            })}
          </span>
        );
      })}
    </p>
  );
}

export function BlogArticleCta() {
  return (
    <p className="pt-4">
      <EditableCta cmsKey="blog.articleCta" href="/kontakt" label="Beratungstermin buchen" className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-5 text-sm text-white" />
    </p>
  );
}
