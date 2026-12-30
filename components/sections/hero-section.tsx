"use client";

import Link from "next/link";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { hero } from "@/lib/site-content";

const SIDE_HREFS = [
  "/programme/schueleraustausch",
  "/programme/usa-classic",
  "/programme/freiwilligenarbeit",
  "/programme/work-and-travel",
] as const;

function HeroCopy() {
  return (
    <>
      <EditableText
        cmsKey="hero.title"
        value={hero.title}
        label="Hero Titel"
        as="h1"
        className="w-full font-display text-[clamp(2.4rem,6vw,4.6rem)] font-medium leading-[1.02] tracking-[-0.03em] text-white"
        multiline
      />
      <EditableText
        cmsKey="hero.lead"
        value={hero.lead}
        label="Hero Lead"
        as="p"
        className="mt-3 w-full max-w-none text-sm leading-relaxed text-white sm:mt-5 sm:text-lg"
        multiline
      />
      <div className="mt-4 flex flex-col gap-2 sm:mt-8 sm:flex-row sm:gap-3">
        <EditableCta cmsKey="hero.cta.primary" href="/kontakt" label="Beratungstermin buchen" className="btn-glass-on-dark inline-flex min-h-11 items-center justify-center px-5 text-sm font-medium" />
        <EditableCta cmsKey="hero.cta.secondary" href="/programme" label="Programme ansehen" className="btn-light inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-medium" />
      </div>
    </>
  );
}

function SidePhoto({ index, priority = false, preload = false }: { index: number; priority?: boolean; preload?: boolean }) {
  const cms = useCmsOptional();
  const photo = hero.sides[index];
  const href = SIDE_HREFS[index] ?? "/programme";
  const image = (
    <EditableImage
      cmsKey={`hero.sides.${index}`}
      photo={photo}
      label={`Hero Seite ${index + 1}`}
      priority={priority}
      preload={preload}
      sizes="(max-width: 390px) 100vw, (max-width: 768px) 100vw, (max-width: 1024px) 50vw, (max-width: 1366px) 22vw, 22vw"
      className="absolute inset-0"
    />
  );
  return (
    <div className="relative z-20 min-h-0 flex-1 overflow-hidden bg-white">
      {cms?.editMode ? image : <Link href={href} className="absolute inset-0 z-20" aria-label={photo.alt}>{image}</Link>}
    </div>
  );
}

export function HeroSection() {
  const cms = useCmsOptional();
  const editPad = cms?.editMode ? "pb-36 lg:pb-44" : "";
  return (
    <section className="relative bg-white pt-[calc(4rem+env(safe-area-inset-top))]" data-cms-section="hero">
      <div className="grid grid-cols-1 gap-px bg-white lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.56fr)_minmax(0,0.72fr)]">
        <div className="hidden min-h-0 flex-col gap-px bg-white lg:flex">
          <SidePhoto index={0} />
          <SidePhoto index={1} />
        </div>

        <div className="relative min-h-[44svh] overflow-hidden bg-neutral-100 lg:min-h-0">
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
        </div>

        <div className="hidden min-h-0 flex-col gap-px bg-white lg:flex">
          <SidePhoto index={2} />
          <SidePhoto index={3} />
        </div>
      </div>

      <div className={`pointer-events-none relative z-10 -mt-[44svh] flex min-h-[44svh] flex-col justify-end bg-gradient-to-t from-black/80 via-black/50 to-black/25 px-4 pb-5 pt-10 sm:px-8 lg:absolute lg:bottom-0 lg:left-[24%] lg:right-[24%] lg:mt-0 lg:min-h-0 lg:bg-gradient-to-t lg:from-black/80 lg:via-black/45 lg:to-transparent lg:px-8 lg:pb-12 lg:pt-24 [&_[data-cms-key]]:pointer-events-auto [&_a]:pointer-events-auto [&_button]:pointer-events-auto ${editPad}`}>
        <HeroCopy />
      </div>

      <div className="section-wrap grid grid-cols-2 gap-2 py-3 lg:hidden">
        {hero.sides.map((photo, index) => (
          <div key={`${photo.src}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-2xl">
            {cms?.editMode ? (
              <EditableImage cmsKey={`hero.sides.${index}`} photo={photo} label={`Hero Seite ${index + 1}`} sizes="50vw" className="absolute inset-0" />
            ) : (
              <Link href={SIDE_HREFS[index] ?? "/programme"} className="absolute inset-0" aria-label={photo.alt}>
                <EditableImage cmsKey={`hero.sides.${index}`} photo={photo} label={`Hero Seite ${index + 1}`} sizes="50vw" className="absolute inset-0" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
