"use client";

import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { competencies, pillars } from "@/lib/site-content";

export function PillarsSection() {
  return (
    <section className="bg-foreground text-background">
      <div className="section-wrap section-space">
        <RevealGroup>
          <RevealItem index={0}>
            <EditableText
              cmsKey="home.pillars.eyebrow"
              value="Drei Gedanken"
              label="Säulen Eyebrow"
              as="p"
              className="text-xs uppercase tracking-[0.18em] text-white/60"
            />
            <EditableText
              cmsKey="home.pillars.title"
              value="Ausland. Persönlichkeit. Zukunft."
              label="Säulen Titel"
              as="h2"
              multiline
              className="mt-4 max-w-[14ch] font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.03em]"
            />
            <EditableText
              cmsKey="home.pillars.lead"
              value="Ein Auslandsaufenthalt ist keine Auszeit vom Leben. Er ist ein Schritt hinein ins eigene Leben."
              label="Säulen Lead"
              as="p"
              multiline
              className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg"
            />
          </RevealItem>
          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {pillars.map((pillar, index) => (
              <RevealItem key={pillar.index} index={index + 1} className="h-full">
                <article className="flex h-full flex-col rounded-3xl bg-white/10 px-5">
                  <p className="pt-5 font-display text-4xl tracking-[-0.04em] text-white/35">{pillar.index}</p>
                  <EditableText
                    cmsKey={`home.pillars.${index}.title`}
                    value={pillar.title}
                    label={`Säule ${index + 1} Titel`}
                    as="h3"
                    className="mt-3 text-2xl font-medium"
                  />
                  <EditableText
                    cmsKey={`home.pillars.${index}.means`}
                    value={pillar.means}
                    label={`Säule ${index + 1} Bedeutung`}
                    as="p"
                    multiline
                    className="mt-3 leading-relaxed text-white/80"
                  />
                  <div className="text-white/75">
                    <Fold title="Was dazugehört">
                      <EditableText
                        cmsKey={`home.pillars.${index}.expect`}
                        value={pillar.expect}
                        label={`Säule ${index + 1} Erwartung`}
                        as="p"
                        multiline
                        className="leading-relaxed text-white/70"
                      />
                    </Fold>
                  </div>
                </article>
              </RevealItem>
            ))}
          </div>
        </RevealGroup>
      </div>
      <div className="bg-background text-foreground">
        <div className="section-wrap section-space">
          <RevealGroup>
            <RevealItem index={0}>
              <EditableText
                cmsKey="home.competencies.title"
                value="Sozialkompetenzen für die Arbeitswelt von morgen."
                label="Kompetenzen Titel"
                as="h2"
                multiline
                className="max-w-[18ch] font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] tracking-[-0.03em]"
              />
              <EditableText
                cmsKey="home.competencies.lead"
                value="Gute Schulnoten und Fachwissen bleiben wichtig. Allein reichen sie häufig nicht mehr aus."
                label="Kompetenzen Lead"
                as="p"
                multiline
                className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
              />
            </RevealItem>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {competencies.map((item, index) => (
                <RevealItem key={item.title} index={index + 1} className="h-full">
                  <article className="h-full rounded-3xl bg-secondary px-5">
                    <EditableText
                      cmsKey={`home.competencies.${index}.title`}
                      value={item.title}
                      label={`Kompetenz ${index + 1} Titel`}
                      as="h3"
                      className="pt-5 text-xl font-medium"
                    />
                    <EditableText
                      cmsKey={`home.competencies.${index}.text`}
                      value={item.text}
                      label={`Kompetenz ${index + 1} Text`}
                      as="p"
                      multiline
                      className="py-4 leading-relaxed text-foreground/75"
                    />
                  </article>
                </RevealItem>
              ))}
            </div>
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
