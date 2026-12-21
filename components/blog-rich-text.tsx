import Link from "next/link";

const URL_RE = /(https?:\/\/[^\s<>"'”]+)/g;
const VIDEO_RE = /\[vc_video[^\]]*link=["'”]?(https?:\/\/[^"'”\s\]]+)["'”]?[^\]]*\]/gi;

function keptUrls(chunk: string) {
  const urls = chunk.match(/https?:\/\/[^\s"'<>\]”]+/g) ?? [];
  return urls.length > 0 ? ` ${urls.join(" ")} ` : " ";
}

export function cleanBlogText(value: string) {
  VIDEO_RE.lastIndex = 0;
  return value
    .replace(VIDEO_RE, " ")
    .replace(/\[\/?vc_[^\]]*\]/gi, keptUrls)
    .replace(/\[[a-z0-9_]+[^\]]*\]/gi, keptUrls)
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

export function BlogRichText({ text }: { text: string }) {
  const cleaned = cleanBlogText(text);
  if (!cleaned) return null;
  const parts = cleaned.split(URL_RE);
  const onlyUrl = parts.length === 3 && parts[0] === "" && parts[2] === "";

  if (onlyUrl) {
    const href = parts[1];
    const external = href.startsWith("http");
    return (
      <p>
        <a
          href={href}
          className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-4 text-sm text-white"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          Weiterlesen
        </a>
      </p>
    );
  }

  return (
    <p className="text-base leading-relaxed">
      {parts.map((part, index) => {
        if (!/^https?:\/\//.test(part)) return <span key={`${part.slice(0, 12)}-${index}`}>{part}</span>;
        const href = part.replace(/[),.;”"]+$/, "");
        const trailing = part.slice(href.length);
        const label = isCta(href) ? "Zum Link" : href.replace(/^https?:\/\//, "");
        return (
          <span key={`${href}-${index}`}>
            <a href={href} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
              {label}
            </a>
            {trailing}
          </span>
        );
      })}
    </p>
  );
}

export function BlogArticleCta() {
  return (
    <p className="pt-4">
      <Link href="/kontakt" className="inline-flex min-h-11 items-center rounded-full border border-primary bg-primary px-5 text-sm text-white">
        Beratungstermin buchen -&gt;
      </Link>
    </p>
  );
}
