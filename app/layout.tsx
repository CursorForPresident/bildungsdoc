import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { permanentRedirect, redirect } from "next/navigation";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { BackToTop } from "@/components/back-to-top";
import { BookingFab } from "@/components/booking-fab";
import { CookieBanner, CookieConsentProvider } from "@/components/cookie-banner";
import { ScrollReset } from "@/components/scroll-reset";
import { ContentProvider } from "@/components/cms/content-provider";
import { SkipLink } from "@/components/cms/skip-link";
import { SectionGaps } from "@/components/cms/section-gaps";
import { SiteChrome } from "@/components/cms/site-chrome";
import { MotionRoot } from "@/components/motion-root";
import { ScrollBlur } from "@/components/scroll-blur";
import { findRedirect } from "@/lib/cms/studio";
import { readOverrides } from "@/lib/cms/store";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { toPublicOverrides } from "@/lib/cms/public-overrides";
import { brand, catalog } from "@/lib/site-content";
import { absoluteUrl, siteUrl } from "@/lib/site-url";

function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  style: ["normal", "italic"],
});

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const base = await siteUrl();
  return {
    metadataBase: new URL(base),
    title: {
      default: brand.title,
      template: `%s · ${brand.name}`,
    },
    description: brand.description,
    openGraph: {
      type: "website",
      locale: "de_DE",
      siteName: brand.name,
      title: brand.title,
      description: brand.description,
      images: [{ url: catalog.image.src, width: catalog.image.width, height: catalog.image.height, alt: catalog.image.alt }],
    },
    robots: { index: true, follow: true },
    icons: {
      icon: brand.logo.src,
      apple: brand.logo.src,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerList = await headers();
  const nonce = headerList.get("x-nonce") ?? undefined;
  const pathname = headerList.get("x-pathname") ?? "";
  const [overrides, admin] = await Promise.all([readOverrides(), isAdminAuthenticated()]);
  const initialOverrides = admin ? overrides : toPublicOverrides(overrides);
  const rule = pathname ? findRedirect(overrides.studio, pathname) : null;
  if (rule) {
    if (rule.code === 308) permanentRedirect(rule.to);
    redirect(rule.to);
  }
  const url = await absoluteUrl("/");
  const logoUrl = await absoluteUrl(brand.logo.src);
  const imageUrl = await absoluteUrl(catalog.image.src);

  return (
    <html lang="de" data-scroll-behavior="smooth" data-fill-lines="true" className={`${inter.variable} ${newsreader.variable}`}>
      <body className="font-sans">
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: brand.legalName,
              url,
              email: brand.email,
              telephone: "+493512543405",
              image: imageUrl,
              logo: logoUrl,
              address: {
                "@type": "PostalAddress",
                streetAddress: "ABAKUS BC, Blasewitzer Straße 41",
                addressLocality: "Dresden",
                postalCode: "01307",
                addressRegion: "Sachsen",
                addressCountry: "DE",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: 51.0532249,
                longitude: 13.7798566,
              },
              hasMap: brand.address.maps,
              areaServed: ["Dresden", "Sachsen", "Mitteldeutschland"],
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  opens: "10:00",
                  closes: "20:00",
                },
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: "Saturday",
                  opens: "09:30",
                  closes: "16:00",
                },
              ],
              sameAs: ["https://www.facebook.com/bildungsdoc", "https://x.com/bildungsdoc"],
            }),
          }}
        />
        <MotionRoot>
          <ContentProvider initialOverrides={initialOverrides}>
            <CookieConsentProvider>
              <SkipLink />
              <ScrollBlur />
              <ScrollReset />
              <SiteChrome>{children}</SiteChrome>
              <SectionGaps />
              <BookingFab />
              <BackToTop />
              <CookieBanner />
            </CookieConsentProvider>
          </ContentProvider>
        </MotionRoot>
      </body>
    </html>
  );
}
