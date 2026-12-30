const IMAGE_EXT = /\.(avif|jpe?g|png|webp)$/i;

function parseHttps(src: string) {
  try {
    const url = new URL(src);
    if (url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

export function isPexelsImage(src: string) {
  const url = parseHttps(src);
  return Boolean(url && url.hostname === "images.pexels.com" && url.pathname.startsWith("/photos/"));
}

export function isBlobImage(src: string) {
  const url = parseHttps(src);
  if (!url) return false;
  const host = url.hostname.toLowerCase();
  const allowedHost = host === "blob.vercel-storage.com" || host.endsWith(".blob.vercel-storage.com") || host.endsWith(".public.blob.vercel-storage.com");
  if (!allowedHost) return false;
  return IMAGE_EXT.test(url.pathname);
}

export function isLocalUpload(src: string) {
  return /^\/uploads\/[a-zA-Z0-9._-]+\.(avif|jpe?g|png|webp)$/i.test(src);
}

export function isLocalBrandAsset(src: string) {
  return src === "/logo.png" || src === "/katalog.jpg";
}

export function isPublicImage(src: string) {
  return isPexelsImage(src) || isBlobImage(src) || isLocalUpload(src) || isLocalBrandAsset(src);
}

export function isAllowedStoredImage(src: string) {
  return isPublicImage(src);
}

export function publicImageSrc(override: string | undefined, fallback: string) {
  if (override && isPublicImage(override)) return override;
  if (isPublicImage(fallback) || fallback.startsWith("/")) return fallback;
  return fallback;
}

function decodeBasicEntities(value: string) {
  let next = value;
  for (let pass = 0; pass < 3; pass += 1) {
    const decoded = next
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"');
    if (decoded === next) break;
    next = decoded;
  }
  return next;
}

const PUBLIC_TEXT_PATCHES: Record<string, (value: string) => string> = {
  "classic.safety.title": (value) => {
    const normalized = decodeBasicEntities(value).trim();
    if (/^Gastfamilie\s*(?:&|und)\s*Sicherheit$/i.test(normalized)) return "Gastfamilie und Sicherheit";
    if (/Sicherheit\s*[–-]\s*rundum/i.test(normalized)) return "Gastfamilie und Sicherheit";
    return normalized;
  },
  "usaClassic.individual.0": (value) =>
    decodeBasicEntities(value)
      .replace(/450\s*€/gi, "350 €")
      .replace(/450€/gi, "350€"),
};

export function fixPublicCopy(value: string) {
  return decodeBasicEntities(value)
    .replace(/Peroenlichkeit/g, "Persönlichkeit")
    .replace(/Empholenes/g, "Empfohlenes")
    .replace(/zum Bespiel/g, "zum Beispiel")
    .replace(/Rückehr/g, "Rückkehr")
    .replace(/tägöich/g, "täglich")
    .replace(/täglich!Deine/g, "täglich! Deine")
    .replace(/SCHULzeit/g, "Schulzeit")
    .replace(/wp-content\/uploads\/[^"'\\\s]*/gi, "");
}

export function collapseFlowBreaks(value: string) {
  return value.replace(/\r\n/g, "\n").replace(/[^\S\n]*\n[^\S\n]*/g, " ").replace(/ {2,}/g, " ");
}

export function displayCmsText(key: string, value: string, options?: { multiline?: boolean; heading?: boolean }) {
  const normalized = value.replace(/\r\n/g, "\n");
  const heading = Boolean(options?.heading) || /(?:^|\.)(title|heading)$/.test(key) || key.endsWith(".q");
  const faq = key.startsWith("faq.item.") || key.startsWith("faq.");
  if (heading || faq || !options?.multiline) return collapseFlowBreaks(normalized);
  return normalized;
}

export function publicText(override: string | undefined, fallback: string) {
  if (typeof override !== "string") return fixPublicCopy(fallback);
  return fixPublicCopy(override);
}

export function publicTextForKey(key: string, override: string | undefined, fallback: string) {
  const value = publicText(override, fallback);
  const patch = PUBLIC_TEXT_PATCHES[key];
  return patch ? patch(value) : value;
}

export function publicRichText(override: string | undefined, fallback: string) {
  return publicText(override, fallback);
}
