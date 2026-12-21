/** @type {import('next').NextConfig} */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.pexels.com https://www.bildungsdoc.de https://*.public.blob.vercel-storage.com https://*.blob.vercel-storage.com",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://www.openstreetmap.org",
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig = {
  experimental: {
    proxyClientMaxBodySize: "8mb",
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 1080, 1920],
    imageSizes: [256, 384],
    remotePatterns: [
      { protocol: "https", hostname: "www.bildungsdoc.de" },
      { protocol: "https", hostname: "images.pexels.com" },
      { protocol: "https", hostname: "**.vercel-storage.com" },
    ],
  },
  async redirects() {
    return [
      { source: "/finde-deinen-weg/", destination: "/finde-deinen-weg", permanent: true },
      { source: "/arbeitsmarkt-der-zukunft/", destination: "/arbeitsmarkt-der-zukunft", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-DNS-Prefetch-Control", value: "off" },
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
        ],
      },
    ];
  },
};

export default nextConfig;
