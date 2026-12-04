import { SiteImage } from "@/components/site-image";
import { gallery } from "@/lib/site-content";

export function GallerySection() {
  return (
    <section aria-label="Bildstrecke" className="py-4 md:py-8">
      <div className="section-wrap mb-5 flex items-end justify-between gap-4">
        <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-none tracking-[-0.03em]">Unterwegs.</h2>
        <p className="hidden max-w-xs text-sm text-muted-foreground md:block">
          Seitlich wischen. Das erste Bild ist von bildungsdoc, die übrigen sind Fotos von Pexels.
        </p>
      </div>
      <div className="snap-gallery flex gap-3 overflow-x-auto px-5 pb-6 md:gap-4 md:px-10 lg:px-16">
        {gallery.map((photo, index) => (
          <figure
            key={`${photo.src}-${index}`}
            className="relative h-[62svh] max-h-[640px] w-[82vw] shrink-0 overflow-hidden rounded-3xl min-[390px]:w-[78vw] md:w-[46vw] lg:w-[32vw]"
          >
            <SiteImage photo={photo} sizes="(max-width: 768px) 82vw, 32vw" />
          </figure>
        ))}
      </div>
    </section>
  );
}
