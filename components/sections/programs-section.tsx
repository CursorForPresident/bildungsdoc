"use client";

import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { ProgramCard } from "@/components/program-card";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { isWideProgramGrid } from "@/lib/program-grid";
import { sortAuslandPrograms } from "@/lib/program-order";
import { groupLabels } from "@/lib/site-content";

const featured = sortAuslandPrograms();
const GAP_KEY = "home.programs.gapBefore";

function programsCtaLabel(count: number) {
  return `Alle ${count} Programme`;
}

export function ProgramsSection() {
  const cms = useCmsOptional();
  const programs = featured;
  const wide = isWideProgramGrid(programs.length);
  const allLabel = programsCtaLabel(programs.length);
  const storedGap = Number.parseInt(cms?.style(GAP_KEY)?.gap || "", 10);
  const gap = Number.isFinite(storedGap) ? storedGap : 12;

  return (
    <section id="programme" className="pb-3 pt-2 md:pb-8 md:pt-4" data-cms-section="programme" style={{ paddingTop: gap }}>
      <div className="section-wrap">
        {cms?.editMode ? (
          <label className="mb-3 flex items-center gap-3 text-sm">
            <span>Freiraum oben</span>
            <input
              type="range"
              min={0}
              max={160}
              value={gap}
              aria-label="Freiraum über Ausland-Programme"
              onChange={(event) => cms.setStyle(GAP_KEY, { gap: `${event.target.value}px` })}
            />
            <span className="tabular-nums">{gap}px</span>
          </label>
        ) : null}
        <RevealGroup>
          <RevealItem index={0}>
            <EditableText
              cmsKey="home.programs.eyebrow"
              value="Programme"
              label="Programme Eyebrow"
              as="p"
              className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
            />
            <EditableText
              cmsKey="home.programs.title"
              value="Während der Schulzeit und danach."
              label="Programme Titel"
              as="h2"
              multiline
              className="mt-3 w-full font-display text-[clamp(1.45rem,3.4vw,2.35rem)] leading-[1.12] tracking-[-0.03em] md:mt-4"
            />
            <EditableText
              cmsKey="home.programs.lead"
              value="Stärke deine Persönlichkeit. Entfalte dein Potenzial. Entwickle die 10 Zukunftskompetenzen, die dir neue Perspektiven eröffnen."
              label="Programme Lead"
              as="p"
              multiline
              className="mt-3 w-full text-base leading-relaxed text-muted-foreground md:mt-4 md:text-lg"
            />
          </RevealItem>
          <div className="mt-3 grid grid-cols-1 gap-4 md:mt-5 md:grid-cols-2 lg:grid-cols-3">
            {programs.flatMap((program, index) => {
              const items = [];
              if (program.slug === "auslandsjahr") {
                items.push(
                  <RevealItem key="after-school" index={index + 1} className="col-span-full">
                    <EditableText
                      cmsKey="home.programs.afterSchool"
                      value="Nach der Schulzeit"
                      label="Nach der Schulzeit"
                      as="p"
                      className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
                    />
                  </RevealItem>,
                );
              }
              items.push(
                <RevealItem key={program.slug} index={index + 1} className="h-full w-full">
                  <ProgramCard program={program} wide={wide} />
                </RevealItem>,
              );
              return items;
            })}
          </div>
          <RevealItem index={1} className="mt-5 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center sm:justify-between">
            <EditableText
              cmsKey="home.programs.aside"
              value={`Dazu ${groupLabels.orientierung}: Studium oder Ausbildung, Arbeitswelt von morgen und Auslandsförderung.`}
              label="Programme Aside"
              as="p"
              multiline
              className="w-full max-w-none text-sm leading-relaxed text-muted-foreground"
            />
            <EditableCta cmsKey="home.programs.all" href="/programme" label={allLabel} lockLabel className="btn btn-solid w-full sm:w-auto" />
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
