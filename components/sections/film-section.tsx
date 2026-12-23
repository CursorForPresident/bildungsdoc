"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { EditableText } from "@/components/cms/editable-text";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { brand, film } from "@/lib/site-content";

type Frame = { top: number; left: number; width: number; height: number };

export function FilmSection() {
  const frameRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [origin, setOrigin] = useState<Frame | null>(null);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!active) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFilm();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  function startFilm() {
    const rect = frameRef.current?.getBoundingClientRect();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setOrigin(
      rect
        ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
        : { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight },
    );
    setActive(true);
    if (reduce) {
      setExpanded(true);
      return;
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setExpanded(true));
    });
  }

  function closeFilm() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setExpanded(false);
    if (reduce) {
      setActive(false);
      setOrigin(null);
      return;
    }
    window.setTimeout(() => {
      setActive(false);
      setOrigin(null);
    }, 480);
  }

  const player = (
    <iframe
      title={film.title}
      src={`https://www.youtube-nocookie.com/embed/${film.youtubeId}?autoplay=1&rel=0`}
      className="absolute inset-0 h-full w-full border-0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );

  return (
    <section className="border-y border-border bg-secondary/30">
      <div className="section-wrap section-space">
        <RevealGroup className="grid gap-4 md:gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-center">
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
              className="mt-3 hidden max-w-xl text-base leading-relaxed text-muted-foreground md:mt-4 md:block md:text-lg"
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
            <div ref={frameRef} className="relative aspect-video overflow-hidden rounded-3xl bg-black">
              {active ? null : (
                <button
                  type="button"
                  onClick={startFilm}
                  className="absolute inset-0 flex min-h-11 flex-col items-center justify-center gap-3 bg-gradient-to-t from-black/70 via-black/35 to-black/20 text-white"
                  aria-label="Film abspielen"
                >
                  <span className="film-play inline-flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border border-white/70 bg-white/20 text-3xl">
                    ▶
                  </span>
                  <span className="text-base font-medium tracking-wide">Film abspielen</span>
                </button>
              )}
            </div>
          </RevealItem>
        </RevealGroup>
      </div>
      {mounted && active && origin
        ? createPortal(
            <>
              <button
                type="button"
                className="film-backdrop"
                data-expanded={expanded ? "true" : "false"}
                aria-label="Film schließen"
                onClick={closeFilm}
              />
              <div
                className="film-stage"
                data-expanded={expanded ? "true" : "false"}
                style={
                  expanded
                    ? undefined
                    : {
                        top: origin.top,
                        left: origin.left,
                        width: origin.width,
                        height: origin.height,
                        borderRadius: "1.5rem",
                      }
                }
              >
                {player}
                <button
                  type="button"
                  onClick={closeFilm}
                  className="absolute right-4 top-[calc(1rem+env(safe-area-inset-top))] z-10 inline-flex min-h-11 items-center rounded-full border border-white/40 bg-black/55 px-4 text-sm text-white"
                >
                  Schließen
                </button>
              </div>
            </>,
            document.body,
          )
        : null}
    </section>
  );
}
