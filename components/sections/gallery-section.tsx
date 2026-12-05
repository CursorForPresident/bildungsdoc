import { RevealGroup, RevealItem } from "@/components/reveal";
import { SiteImage } from "@/components/site-image";
import { gallery } from "@/lib/site-content";

export function GallerySection() {
  return (
    <section aria-label="Bildstrecke" className="section-space">
      <div className="section-wrap">
        <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-none tracking-[-0.03em]">Unterwegs.</h2>
      </div>
      <RevealGroup className="snap-gallery mt-6 flex gap-3 overflow-x-auto px-5 pb-2 md:gap-4 md:px-10 lg:px-16">
        {gallery.map((photo, index) => (
          <RevealItem
            key={`${photo.src}-${index}`}
            index={index}
            className="relative h-[62svh] max-h-[640px] w-[82vw] shrink-0 overflow-hidden rounded-3xl min-[390px]:w-[78vw] md:w-[46vw] lg:w-[32vw]"
          >
            <SiteImage photo={photo} sizes="(max-width: 768px) 82vw, 32vw" className="absolute inset-0" />
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
