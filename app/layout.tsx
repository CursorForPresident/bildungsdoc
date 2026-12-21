import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import { AdminBar } from "@/components/cms/admin-bar";
import { ContentProvider } from "@/components/cms/content-provider";
import { MotionRoot } from "@/components/motion-root";
import { brand } from "@/lib/site-content";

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

export const metadata: Metadata = {
  metadataBase: new URL("https://www.bildungsdoc.de"),
  title: {
    default: brand.title,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "de_DE",
    siteName: brand.name,
    title: brand.title,
    description: brand.description,
    url: "https://www.bildungsdoc.de",
  },
  robots: { index: true, follow: true },
  icons: {
    icon: brand.logo.src,
    apple: brand.logo.src,
  },
};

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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: brand.legalName,
              url: "https://www.bildungsdoc.de",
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
          <ContentProvider>
            {children}
            <AdminBar />
          </ContentProvider>
        </MotionRoot>
      </body>
    </html>
  );
}
