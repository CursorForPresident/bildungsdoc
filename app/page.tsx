import type { Metadata } from "next";
import { PageBlocks } from "@/components/cms/page-blocks";
import { Header } from "@/components/header";
import { ContactCtaSection } from "@/components/sections/contact-cta-section";
import { EditorialSection } from "@/components/sections/editorial-section";
import { DestinationsSection } from "@/components/sections/destinations-section";
import { FilmSection } from "@/components/sections/film-section";
import { ProgramsSection } from "@/components/sections/programs-section";
import { FooterSection } from "@/components/sections/footer-section";
import { HeroSection } from "@/components/sections/hero-section";
import { PhilosophySection } from "@/components/sections/philosophy-section";
import { PillarsSection } from "@/components/sections/pillars-section";
import { resolvePageMetadata } from "@/lib/page-meta";
import { brand } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata("/", brand.title, brand.description);
}

export default function Home() {
  return (
    <>
      <Header overlay />
      <main id="inhalt">
        <HeroSection />
        <PhilosophySection />
        <ProgramsSection />
        <FilmSection />
        <ContactCtaSection />
        <EditorialSection />
        <PillarsSection />
        <DestinationsSection />
        <PageBlocks pageId="home" />
      </main>
      <FooterSection />
    </>
  );
}
