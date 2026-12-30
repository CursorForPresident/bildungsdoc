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

export function fixPublicCopy(value: string) {
  return value
    .replace(/Peroenlichkeit/g, "Persönlichkeit")
    .replace(/Empholenes/g, "Empfohlenes")
    .replace(/zum Bespiel/g, "zum Beispiel")
    .replace(/Rückehr/g, "Rückkehr")
    .replace(/tägöich/g, "täglich")
    .replace(/SCHULzeit/g, "Schulzeit")
    .replace(/wp-content\/uploads\/[^"'\\\s]*/gi, "");
}

export function publicText(override: string | undefined, fallback: string) {
  if (typeof override !== "string") return fixPublicCopy(fallback);
  return fixPublicCopy(override);
}

export function publicRichText(override: string | undefined, fallback: string) {
  return publicText(override, fallback);
}
