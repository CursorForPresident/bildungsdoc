"use client";

import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { audiences } from "@/lib/site-content";

export function PhilosophySection() {
  return (
    <section className="section-space">
      <div className="section-wrap">
        <RevealGroup>
          <RevealItem index={0}>
            <EditableText
              cmsKey="home.audiences.eyebrow"
              value="Für wen wir da sind"
              label="Zielgruppe Eyebrow"
              as="p"
              className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
            />
            <EditableText
              cmsKey="home.audiences.title"
              value="Ein gutes Gefühl für Jugendliche, Eltern und Großeltern."
              label="Zielgruppe Titel"
              as="h2"
              multiline
              className="mt-4 max-w-[16ch] font-display text-[clamp(2.1rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.03em]"
            />
          </RevealItem>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {audiences.map((audience, index) => (
              <RevealItem key={audience.title} index={index + 1} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-secondary">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <EditableImage
                      cmsKey={`home.audiences.${index}.image`}
                      photo={audience.image}
                      label={`${audience.title} Bild`}
                      className="card-media absolute inset-0"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-5">
                    <EditableText
                      cmsKey={`home.audiences.${index}.title`}
                      value={audience.title}
                      label={`${audience.title} Titel`}
                      as="h3"
                      className="pt-5 text-2xl font-medium tracking-tight"
                    />
                    <EditableText
                      cmsKey={`home.audiences.${index}.note`}
                      value={audience.note}
                      label={`${audience.title} Note`}
                      as="p"
                      multiline
                      className="mt-2 text-base leading-relaxed text-foreground/80"
                    />
                    <Fold title="Weitere Punkte">
                      <ul className="space-y-3 text-base leading-relaxed text-foreground/80">
                        {audience.points.map((point, pointIndex) => (
                          <EditableText
                            key={`${audience.title}-${pointIndex}`}
                            cmsKey={`home.audiences.${index}.points.${pointIndex}`}
                            value={point}
                            label={`${audience.title} Punkt ${pointIndex + 1}`}
                            as="li"
                            multiline
                          />
                        ))}
                      </ul>
                    </Fold>
                  </div>
                </article>
              </RevealItem>
            ))}
          </div>
        </RevealGroup>
      </div>
    </section>
  );
}
