const EURO_AMOUNT = /\d[\d.\s]*\s*€|€\s*\d/;

export function isPexelsImage(src: string) {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname === "images.pexels.com";
  } catch {
    return false;
  }
}

export function isBrandImage(src: string) {
  try {
    const url = new URL(src);
    return url.protocol === "https:" && url.hostname === "www.bildungsdoc.de" && url.pathname.startsWith("/wp-content/uploads/");
  } catch {
    return false;
  }
}

export function isAllowedStoredImage(src: string) {
  return isPexelsImage(src) || isBrandImage(src);
}

export function publicImageSrc(override: string | undefined, fallback: string) {
  if (override && isPexelsImage(override)) return override;
  if (isPexelsImage(fallback) || isBrandImage(fallback) || fallback.startsWith("/")) return fallback;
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
