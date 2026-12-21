"use client";

import { useState } from "react";
import { EditableText } from "@/components/cms/editable-text";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { brand, film } from "@/lib/site-content";

export function FilmSection() {
  const [active, setActive] = useState(false);

  return (
    <section className="border-y border-border bg-secondary/30">
      <div className="section-wrap section-space">
        <RevealGroup className="grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
          <RevealItem index={0}>
            <EditableText
              cmsKey="home.film.eyebrow"
              value="Film"
              label="Film Eyebrow"
              as="p"
              className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
            />
            <EditableText
              cmsKey="home.film.title"
              value={film.title}
              label="Film Titel"
              as="h2"
              className="mt-4 font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.08] tracking-[-0.03em]"
            />
            <EditableText
              cmsKey="home.film.lead"
              value={film.lead}
              label="Film Lead"
              as="p"
              multiline
              className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
            />
            <a
              href={brand.filmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-11 items-center underline"
            >
              Auf YouTube öffnen
            </a>
          </RevealItem>
          <RevealItem index={1}>
            <div className="relative aspect-video overflow-hidden rounded-3xl bg-black">
              {active ? (
                <iframe
                  title={film.title}
                  src={`https://www.youtube-nocookie.com/embed/${film.youtubeId}?autoplay=1&rel=0`}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setActive(true)}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-gradient-to-t from-black/70 via-black/35 to-black/20 text-white"
                >
                  <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-white/50 bg-white/15 text-2xl">
                    ▶
                  </span>
                  <span className="text-sm tracking-wide">Film laden</span>
                </button>
              )}
            </div>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
