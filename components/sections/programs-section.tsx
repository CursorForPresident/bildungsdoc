"use client";

import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { ProgramCard } from "@/components/program-card";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { isWideProgramGrid, programColumns } from "@/lib/program-grid";
import { groupLabels, programs } from "@/lib/site-content";

const featured = programs.filter((program) => program.group !== "orientierung");

export function ProgramsSection() {
  const wide = isWideProgramGrid(featured.length);

  return (
    <section id="programme" className="section-space">
      <div className="section-wrap">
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
              className="mt-3 max-w-[16ch] font-display text-[clamp(1.7rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.03em] md:mt-4"
            />
            <EditableText
              cmsKey="home.programs.lead"
              value="Gemeinsam finden wir heraus, welches Programm zu Zielen, Lebenssituation und Zukunftsplänen passt."
              label="Programme Lead"
              as="p"
              multiline
              className="mt-3 hidden max-w-2xl text-base leading-relaxed text-muted-foreground md:mt-4 md:block md:text-lg"
            />
          </RevealItem>
          <div className={`mt-5 grid gap-3 md:mt-10 ${programColumns(featured.length)}`}>
            {featured.map((program, index) => (
              <RevealItem key={program.slug} index={index + 1} className={`h-full ${index >= 4 ? "max-md:hidden" : ""}`}>
                <ProgramCard program={program} wide={wide} />
              </RevealItem>
            ))}
          </div>
          <RevealItem index={1} className="mt-5 flex flex-col gap-3 border-t border-border pt-4 sm:mt-10 sm:flex-row sm:items-center sm:justify-between sm:pt-8">
            <EditableText
              cmsKey="home.programs.aside"
              value={`Dazu ${groupLabels.orientierung}: Studium oder Ausbildung, Arbeitswelt von morgen und Auslandsförderung.`}
              label="Programme Aside"
              as="p"
              multiline
              className="hidden max-w-xl text-sm leading-relaxed text-muted-foreground md:block"
            />
            <Link href="/programme" className="btn btn-solid w-full sm:w-auto" data-fab-clear>
              Alle {featured.length} Programme
            </Link>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
