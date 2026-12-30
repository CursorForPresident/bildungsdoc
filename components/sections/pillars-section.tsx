"use client";

import { CardShell } from "@/components/cms/card-shell";
import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { competencies, pillars } from "@/lib/site-content";

export function PillarsSection() {
  return (
    <section className="bg-[var(--brand)] text-white" data-cms-section="pillars">
      <div className="section-wrap section-space">
        <RevealGroup>
          <RevealItem index={0}>
            <EditableText
              cmsKey="home.pillars.eyebrow"
              value="Drei Gedanken"
              label="Säulen Eyebrow"
              as="p"
              className="text-xs uppercase tracking-[0.18em] text-white/90"
            />
            <EditableText
              cmsKey="home.pillars.title"
              value="Ausland. Persönlichkeit. Zukunft."
              label="Säulen Titel"
              as="h2"
              multiline
              className="mt-3 w-full font-display text-[clamp(1.7rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.03em] md:mt-4"
            />
            <EditableText
              cmsKey="home.pillars.lead"
              value="Ein Auslandsaufenthalt ist keine Auszeit vom Leben. Er ist ein Schritt hinein ins eigene Leben."
              label="Säulen Lead"
              as="p"
              multiline
              className="mt-3 w-full text-base leading-relaxed text-white md:mt-4 md:text-lg"
            />
          </RevealItem>
          <div className="mt-5 grid gap-3 md:mt-12 md:gap-4 lg:grid-cols-3">
            {pillars.map((pillar, index) => (
              <RevealItem key={pillar.index} index={index + 1} className="h-full">
                <article className="flex h-full flex-col rounded-3xl bg-white/10 px-5">
                  <EditableText cmsKey={`home.pillars.${index}.index`} value={pillar.index} label={`Säule ${index + 1} Nummer`} as="p" className="pt-3 font-display text-2xl tracking-[-0.04em] text-white/80 md:pt-5 md:text-4xl" />
                  <EditableText
                    cmsKey={`home.pillars.${index}.title`}
                    value={pillar.title}
                    label={`Säule ${index + 1} Titel`}
                    as="h3"
                    className="mt-2 text-lg font-medium md:mt-3 md:text-2xl"
                  />
                  <EditableText
                    cmsKey={`home.pillars.${index}.means`}
                    value={pillar.means}
                    label={`Säule ${index + 1} Bedeutung`}
                    as="p"
                    multiline
                    className="mt-2 text-sm leading-relaxed text-white md:mt-3 md:text-base"
                  />
                  <div className="text-white">
                    <Fold title={<EditableText cmsKey={`home.pillars.${index}.more`} value="Was das mit dir macht." label={`Säule ${index + 1} Mehr`} as="span" />}>
                      <EditableText
                        cmsKey={`home.pillars.${index}.expect`}
                        value={pillar.expect}
                        label={`Säule ${index + 1} Erwartung`}
                        as="p"
                        multiline
                        className="leading-relaxed text-white"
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
                className="w-full font-display text-[clamp(1.6rem,4.5vw,3.5rem)] leading-[1.05] tracking-[-0.03em]"
              />
              <EditableText
                cmsKey="home.competencies.lead"
                value="Gute Schulnoten und Fachwissen bleiben wichtig. Allein reichen sie häufig nicht mehr aus."
                label="Kompetenzen Lead"
                as="p"
                multiline
                className="mt-3 w-full text-sm leading-relaxed text-muted-foreground md:mt-4 md:text-base"
              />
            </RevealItem>
            <div className="mt-5 grid gap-2 md:mt-10 md:grid-cols-2 md:gap-4">
              {competencies.map((item, index) => (
                <RevealItem key={item.title} index={index + 1} className="h-full">
                  <CardShell cardKey={`card.home.competencies.${index}`} className="h-full rounded-3xl bg-secondary px-5 pb-4">
                    <EditableText
                      cmsKey={`home.competencies.${index}.title`}
                      value={item.title}
                      label={`Kompetenz ${index + 1} Titel`}
                      as="h3"
                      className="pt-3 text-base font-medium md:pt-5 md:text-xl"
                    />
                    <EditableText
                      cmsKey={`home.competencies.${index}.text`}
                      value={item.text}
                      label={`Kompetenz ${index + 1} Text`}
                      as="p"
                      multiline
                      className="mt-2 pb-1 text-sm leading-relaxed text-foreground/75 md:mt-0 md:py-4 md:text-base"
                    />
                  </CardShell>
                </RevealItem>
              ))}
            </div>
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
