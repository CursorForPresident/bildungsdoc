/** @type {import('next').NextConfig} */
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
        ],
      },
    ];
  },
}

export default nextConfig
