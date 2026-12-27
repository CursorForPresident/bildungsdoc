import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { permanentRedirect, redirect } from "next/navigation";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { BackToTop } from "@/components/back-to-top";
import { BookingFab } from "@/components/booking-fab";
import { ContentProvider } from "@/components/cms/content-provider";
import { SiteChrome } from "@/components/cms/site-chrome";
import { MotionRoot } from "@/components/motion-root";
import { ScrollBlur } from "@/components/scroll-blur";
import { findRedirect } from "@/lib/cms/studio";
import { readOverrides } from "@/lib/cms/store";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { toPublicOverrides } from "@/lib/cms/public-overrides";
import { brand } from "@/lib/site-content";
import { absoluteUrl, siteUrl } from "@/lib/site-url";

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

  return (
    <html lang="de" className={`${inter.variable} ${newsreader.variable}`}>
      <body className="font-sans">
        <a
          href="#inhalt"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-background focus:px-4 focus:py-3"
        >
          Zum Inhalt
        </a>
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: brand.legalName,
              url,
              email: brand.email,
              telephone: "+493512543405",
              address: {
                "@type": "PostalAddress",
                streetAddress: "Blasewitzer Straße 41",
                addressLocality: "Dresden",
                postalCode: "01307",
                addressCountry: "DE",
              },
            }),
          }}
        />
        <MotionRoot>
          <ContentProvider initialOverrides={initialOverrides}>
            <ScrollBlur />
            <SiteChrome>{children}</SiteChrome>
            <BackToTop />
            <BookingFab />
          </ContentProvider>
        </MotionRoot>
      </body>
    </html>
  );
}
