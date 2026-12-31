"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { useMediaConsent } from "@/components/cookie-banner";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { safeYoutubeId } from "@/lib/cms/embed";
import { brand, film } from "@/lib/site-content";

type Frame = { top: number; left: number; width: number; height: number };

export function FilmSection() {
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaConsent = useMediaConsent();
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
    if (!safeYoutubeId(film.youtubeId)) return;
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

  const videoId = safeYoutubeId(film.youtubeId);
  const player = videoId ? (
    <iframe
      title={film.title}
      src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
      className="absolute inset-0 h-full w-full border-0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
    />
  ) : null;

  return (
    <section className="border-y border-border bg-secondary/30" data-cms-section="film">
      <div className="section-wrap section-space">
        <RevealGroup>
          <RevealItem index={0}>
            <EditableText
              cmsKey="home.film.eyebrow"
              value="Film"
              label="Film Eyebrow"
              as="p"
              className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
            />
            <EditableText
              cmsKey="gallery.title"
              value="Gut beraten. Sicher ins Ausland."
              label="Film Titel"
              as="h2"
              className="mt-3 w-full font-display text-[clamp(1.9rem,4vw,3rem)] leading-[1.08] tracking-[-0.03em] md:mt-4"
            />
            <EditableText
              cmsKey="home.film.title"
              value={film.title}
              label="Film Untertitel"
              as="p"
              className="mt-2 w-full text-sm text-muted-foreground md:text-base"
            />
          </RevealItem>
          <RevealItem index={1}>
            <div ref={frameRef} className="relative mt-4 aspect-video overflow-hidden rounded-3xl bg-neutral-900 md:mt-8">
              {active ? null : (
                <button
                  type="button"
                  onClick={startFilm}
                  className="absolute inset-0 flex min-h-11 flex-col items-center justify-center gap-3 bg-gradient-to-t from-black/70 via-black/35 to-black/20 text-white"
                  aria-label="Film abspielen"
                >
                  <span className="film-play relative z-10 inline-flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full border border-white/70 bg-white/20 text-3xl">
                    ▶
                  </span>
                  <EditableText cmsKey="home.film.play" value="Film abspielen" label="Film abspielen" as="span" className="relative z-10 text-base font-medium tracking-wide" />
                  {mediaConsent ? null : (
                    <span className="relative z-10 max-w-md px-4 text-center text-sm leading-relaxed text-white/90">
                      YouTube lädt erst nach diesem Klick. Dabei wird Ihre IP-Adresse an YouTube übermittelt.
                    </span>
                  )}
                </button>
              )}
            </div>
          </RevealItem>
          <RevealItem index={0}>
            <EditableText
              cmsKey="home.film.lead"
              value={film.lead}
              label="Film Lead"
              as="p"
              multiline
              className="mt-4 w-full text-sm leading-relaxed text-muted-foreground md:mt-6 md:text-base"
            />
            <EditableCta cmsKey="home.film.youtube" href={brand.filmUrl} label="Auf YouTube öffnen" external className="mt-4 inline-flex min-h-11 items-center underline" />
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
                  <EditableText cmsKey="home.film.close" value="Schließen" label="Film schließen" as="span" />
                </button>
              </div>
            </>,
            document.body,
          )
        : null}
    </section>
  );
}
