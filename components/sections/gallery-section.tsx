"use client";

import { useEffect, useState } from "react";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { gallery } from "@/lib/site-content";

export function GallerySection() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduceMotion || paused || held) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % gallery.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [held, paused, reduceMotion]);

  function go(next: number) {
    setIndex((next + gallery.length) % gallery.length);
  }

  return (
    <section aria-label="Bildstrecke" className="section-space">
      <div className="section-wrap">
        <EditableText cmsKey="gallery.title" value="Unterwegs." label="Bildstrecke Titel" as="h2" className="font-display text-[clamp(1.7rem,4vw,3.25rem)] leading-none tracking-[-0.03em]" />
      </div>

      <div className="mx-4 mt-4 md:hidden">
        <div
          className="relative h-[32svh] max-h-[240px] overflow-hidden rounded-2xl"
          aria-roledescription="Karussell"
          aria-label="Unterwegs"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onPointerDown={() => setHeld(true)}
          onPointerUp={() => setHeld(false)}
          onPointerCancel={() => setHeld(false)}
        >
          {gallery.map((photo, photoIndex) => (
            <div
              key={`${photo.src}-${photoIndex}`}
              className={`absolute inset-0 transition-opacity duration-700 ${photoIndex === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
              aria-hidden={photoIndex !== index}
            >
              <div className={`absolute inset-0 ${photoIndex === index && !reduceMotion ? "gallery-kenburns" : ""}`}>
                <EditableImage cmsKey={`gallery.${photoIndex}`} photo={photo} label={`Bild ${photoIndex + 1}`} sizes="100vw" className="absolute inset-0" />
              </div>
            </div>
          ))}
          <button
            type="button"
            className="absolute left-2 top-1/2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-lg text-white"
            aria-label="Vorheriges Bild"
            onClick={() => go(index - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="absolute right-2 top-1/2 z-10 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-lg text-white"
            aria-label="Nächstes Bild"
            onClick={() => go(index + 1)}
          >
            ›
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2">
          {reduceMotion ? (
            <span className="inline-flex min-h-11 items-center px-1 text-sm text-muted-foreground">Bildstrecke</span>
          ) : (
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border px-3 text-sm"
              aria-pressed={paused}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? "Abspielen" : "Pause"}
            </button>
          )}
          <p className="min-w-12 text-sm tabular-nums" aria-live="polite">
            {index + 1}/{gallery.length}
          </p>
        </div>
      </div>

      <RevealGroup className="snap-gallery mt-6 hidden gap-4 overflow-x-auto px-10 pb-2 md:flex lg:px-16">
        {gallery.map((photo, photoIndex) => (
          <RevealItem
            key={`${photo.src}-${photoIndex}`}
            index={photoIndex}
            className="relative h-[62svh] max-h-[640px] w-[46vw] shrink-0 overflow-hidden rounded-3xl lg:w-[32vw]"
          >
            <EditableImage cmsKey={`gallery.${photoIndex}`} photo={photo} label={`Bild ${photoIndex + 1}`} sizes="(max-width: 1024px) 46vw, 32vw" className="absolute inset-0" />
          </RevealItem>
        ))}
      </RevealGroup>
    </section>
  );
}
