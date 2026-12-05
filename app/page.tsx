import { Header } from "@/components/header";
import { CollectionSection } from "@/components/sections/collection-section";
import { EditorialSection } from "@/components/sections/editorial-section";
import { DestinationsSection } from "@/components/sections/destinations-section";
import { FeaturedProductsSection } from "@/components/sections/featured-products-section";
import { FooterSection } from "@/components/sections/footer-section";
import { GallerySection } from "@/components/sections/gallery-section";
import { HeroSection } from "@/components/sections/hero-section";
import { PhilosophySection } from "@/components/sections/philosophy-section";
import { TechnologySection } from "@/components/sections/technology-section";
import { TestimonialsSection } from "@/components/sections/testimonials-section";

export default function Home() {
  return (
    <>
      <Header overlay />
      <main id="inhalt">
        <HeroSection />
        <PhilosophySection />
        <FeaturedProductsSection />
        <DestinationsSection />
        <TechnologySection />
        <GallerySection />
        <CollectionSection />
        <EditorialSection />
        <TestimonialsSection />
      </main>
      <FooterSection />
    </>
  );
}
