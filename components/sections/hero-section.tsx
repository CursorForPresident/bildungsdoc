import Link from "next/link";
import { SiteImage } from "@/components/site-image";
import { FlowButton } from "@/components/ui/flow-button";
import { brand, hero } from "@/lib/site-content";

export function HeroSection() {
  return (
    <section className="bg-background">
      <div className="grid min-h-[100svh] lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.5fr)_minmax(0,0.7fr)] lg:gap-3 lg:p-3 lg:pt-[calc(4.5rem+env(safe-area-inset-top))]">
        <div className="hidden flex-col gap-3 lg:flex">
          {hero.sides.slice(0, 2).map((photo) => (
            <div key={photo.src} className="relative min-h-0 flex-1 overflow-hidden rounded-3xl">
              <SiteImage photo={photo} sizes="22vw" />
            </div>
          ))}
        </div>

        <div className="relative min-h-[100svh] overflow-hidden lg:min-h-0 lg:rounded-3xl">
          <SiteImage
            photo={hero.image}
            priority
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="absolute inset-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/30" />
          <div className="relative flex min-h-[100svh] flex-col justify-end px-5 pb-10 pt-28 sm:px-8 lg:min-h-[calc(100svh-6rem)] lg:px-10 lg:pb-12">
            <p className="text-sm tracking-wide text-white/80">{hero.eyebrow}</p>
            <h1 className="display mt-3 max-w-[12ch] text-white">{hero.title}</h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">{hero.lead}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <FlowButton href="/beratung" text={brand.ctaShort} tone="inverse" className="w-full sm:w-auto" />
              <Link href="/programme" className="btn border border-white/40 text-white">
                Programme ansehen
              </Link>
            </div>
          </div>
        </div>

        <div className="hidden flex-col gap-3 lg:flex">
          {hero.sides.slice(2).map((photo) => (
            <div key={photo.src} className="relative min-h-0 flex-1 overflow-hidden rounded-3xl">
              <SiteImage photo={photo} sizes="22vw" />
            </div>
          ))}
        </div>
      </div>

      <div className="snap-gallery flex gap-3 overflow-x-auto px-5 py-4 lg:hidden">
        {hero.sides.map((photo) => (
          <div key={photo.src} className="relative h-36 w-[68vw] max-w-xs shrink-0 overflow-hidden rounded-2xl min-[390px]:h-40">
            <SiteImage photo={photo} sizes="70vw" />
          </div>
        ))}
      </div>
    </section>
  );
}
