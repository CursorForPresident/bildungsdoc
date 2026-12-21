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

const legacy = [
  ["/schuelersprachreisen", "/programme/schuelersprachreisen"],
  ["/schueleraustausch", "/programme/schueleraustausch"],
  ["/auslandsjahr", "/programme/auslandsjahr"],
  ["/auslandsfoerderung", "/programme/auslandsfoerderung"],
  ["/freiwilligenarbeit", "/programme/freiwilligenarbeit"],
  ["/work-and-travel-auslandsjahr", "/programme/work-and-travel"],
  ["/auslandspraktikum", "/programme/auslandspraktikum"],
  ["/erfahrungen-im-ausland", "/blog"],
  ["/sprachreisen-fuer-erwachsene-2", "/programme/sprachreisen-erwachsene"],
  ["/sprachreisen-fuer-erwachsene-angebote", "/programme/sprachreisen-erwachsene"],
  ["/auslandsjahr-nach-dem-abitur", "/programme/auslandsjahr"],
  ["/auslandsjahr-angebote", "/programme/auslandsjahr"],
  ["/schuelersprachreisen-weltweit", "/programme/schuelersprachreisen"],
  ["/schuelersprachreisen-katalog", "/katalog"],
  ["/schueleraustausch-angebote", "/programme/schueleraustausch"],
  ["/high-school-year-katalog", "/katalog"],
  ["/fragen-antworten", "/faq"],
  ["/fragen-au-pair", "/faq"],
  ["/fragen-auslandsaufenthalte", "/faq"],
  ["/fragen-auslandsjahr", "/faq"],
  ["/fragen-auslandspraktikum", "/faq"],
  ["/fragen-freiwilligenarbeit", "/faq"],
  ["/fragen-schueleraustausch", "/faq"],
  ["/fragen-work-and-travel", "/faq"],
  ["/videos-auslandsjahr", "/videos"],
  ["/videos-high-school-year", "/videos"],
  ["/videos-schueleraustausch", "/videos"],
  ["/videos-work-and-travel", "/videos"],
  ["/infoveranstaltung-schueleraustausch", "/infoveranstaltung-schuelersprachreise-schueleraustausch"],
  ["/auslandsberatung-leipzig", "/auslandsberatung"],
  ["/auslandsberatung-online", "/beratung"],
  ["/preise-schueleraustausch-high-school", "/programme/schueleraustausch"],
  ["/preise-schuelersprachreisen", "/programme/schuelersprachreisen"],
  ["/work-and-travel-angebote", "/programme/work-and-travel"],
  ["/freiwilligenarbeit-weltweit", "/programme/freiwilligenarbeit"],
  ["/auslandspraktika-angebote", "/programme/auslandspraktikum"],
  ["/finde-deinen-weg/", "/finde-deinen-weg"],
  ["/arbeitsmarkt-der-zukunft/", "/arbeitsmarkt-der-zukunft"],
];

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
      ...legacy.flatMap(([source, destination]) => {
        const bare = source.endsWith("/") ? source.slice(0, -1) : source;
        return [
          { source: bare, destination, permanent: true },
          { source: `${bare}/`, destination, permanent: true },
        ];
      }),
      { source: "/blog/category/:slug", destination: "/blog", permanent: true },
      { source: "/blog/category/:slug/", destination: "/blog", permanent: true },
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
