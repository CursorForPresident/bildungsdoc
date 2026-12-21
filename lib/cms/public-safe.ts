const EURO_AMOUNT = /\d[\d.\s]*\s*€|€\s*\d/;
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

export function isBrandImage(src: string) {
  const url = parseHttps(src);
  return Boolean(url && url.hostname === "www.bildungsdoc.de" && url.pathname.startsWith("/wp-content/uploads/"));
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

export function isPublicImage(src: string) {
  return isPexelsImage(src) || isBrandImage(src) || isBlobImage(src) || isLocalUpload(src);
}

export function isAllowedStoredImage(src: string) {
  return isPublicImage(src);
}

export function publicImageSrc(override: string | undefined, fallback: string) {
  if (override && isPublicImage(override)) return override;
  if (isPublicImage(fallback) || fallback.startsWith("/")) return fallback;
  return fallback;
}

export function publicText(override: string | undefined, fallback: string) {
  if (typeof override !== "string" || override.length === 0) return fallback;
  if (EURO_AMOUNT.test(override) && !EURO_AMOUNT.test(fallback)) return fallback;
  return override;
}

export function containsEuroAmount(value: string) {
  return EURO_AMOUNT.test(value);
}
