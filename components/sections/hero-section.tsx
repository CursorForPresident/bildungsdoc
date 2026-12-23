"use client";

import Link from "next/link";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { hero } from "@/lib/site-content";

function SidePhoto({ index, priority = false, preload = false }: { index: number; priority?: boolean; preload?: boolean }) {
  const photo = hero.sides[index];
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
      <EditableImage
        cmsKey={`hero.sides.${index}`}
        photo={photo}
        label={`Hero Seite ${index + 1}`}
        priority={priority}
        preload={preload}
        sizes="(max-width: 390px) 100vw, (max-width: 768px) 100vw, (max-width: 1024px) 50vw, (max-width: 1366px) 22vw, 22vw"
        className="absolute inset-0"
      />
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="bg-white pt-[calc(4rem+env(safe-area-inset-top))]">
      <div className="grid min-h-[calc(100svh-4rem)] grid-cols-1 gap-px bg-white lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.56fr)_minmax(0,0.72fr)]">
        <div className="hidden min-h-0 flex-col gap-px bg-white lg:flex">
          <SidePhoto index={0} />
          <SidePhoto index={1} />
        </div>

        <div className="relative min-h-[52svh] overflow-hidden bg-neutral-100 lg:min-h-0">
          <div className="absolute inset-0 z-0">
            <EditableImage
              cmsKey="hero.image"
              photo={hero.image}
              label="Hero Hauptbild"
              priority
              preload
              sizes="(max-width: 390px) 100vw, (max-width: 768px) 100vw, (max-width: 1024px) 100vw, (max-width: 1366px) 60vw, 60vw"
              className="absolute inset-0"
              pencilClassName="top-4 right-4"
            />
          </div>
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-black/80 via-black/50 to-black/25" />
          <div className="pointer-events-none relative z-10 flex min-h-[52svh] flex-col justify-end px-4 pb-5 pt-12 sm:px-8 lg:min-h-[calc(100svh-4rem)] lg:px-10 lg:pb-12 [&_[data-cms-key]]:pointer-events-auto [&_a]:pointer-events-auto [&_button]:pointer-events-auto">
            <EditableText
              cmsKey="hero.title"
              value={hero.title}
              label="Hero Titel"
              as="h1"
              className="max-w-[14ch] font-display text-[clamp(2.4rem,6vw,4.6rem)] font-medium leading-[1.02] tracking-[-0.03em] text-white"
              multiline
            />
            <EditableText
              cmsKey="hero.lead"
              value={hero.lead}
              label="Hero Lead"
              as="p"
              className="mt-3 max-w-xl text-sm leading-relaxed text-white sm:mt-5 sm:text-lg"
              multiline
            />
            <div className="mt-4 flex flex-col gap-2 sm:mt-8 sm:flex-row sm:gap-3">
              <Link href="/kontakt" className="btn-glass-on-dark inline-flex min-h-11 items-center justify-center px-5 text-sm font-medium">
                Beratungstermin buchen -&gt;
              </Link>
              <Link href="/programme" className="btn-light inline-flex min-h-11 items-center justify-center px-5 text-sm font-medium">
                Programme ansehen
              </Link>
            </div>
          </div>
        </div>

        <div className="hidden min-h-0 flex-col gap-px bg-white lg:flex">
          <SidePhoto index={2} />
          <SidePhoto index={3} />
        </div>
      </div>

      <div className="section-wrap grid grid-cols-2 gap-2 py-3 lg:hidden">
        {hero.sides.map((photo, index) => (
          <div key={`${photo.src}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            <EditableImage cmsKey={`hero.sides.${index}`} photo={photo} label={`Hero Seite ${index + 1}`} sizes="50vw" className="absolute inset-0" />
          </div>
        ))}
      </div>
    </section>
  );
}
