import type { Metadata } from "next";
import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { ProgramCard } from "@/components/program-card";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { isWideProgramGrid, programColumns } from "@/lib/program-grid";
import { editorialPages } from "@/lib/editorial-pages";
import { groupLabels, programs, type ProgramGroup } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Programme",
  description: "Schüleraustausch, Sprachreisen, Auslandsjahr, Work & Travel, Freiwilligenarbeit und Förderung bei bildungsdoc.",
};

const order: ProgramGroup[] = ["schule", "danach", "orientierung"];

export default function ProgrammePage() {
  return (
    <PageFrame>
      <div className="section-wrap pt-12 md:pt-16">
        <EditableText
          cmsKey="programme.eyebrow"
          value="Programme"
          label="Programme Eyebrow"
          as="p"
          className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
        />
        <EditableText
          cmsKey="programme.title"
          value="Auslandsaufenthalte für unterschiedliche Lebensabschnitte."
          label="Programme Titel"
          as="h1"
          multiline
          className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]"
        />
      </div>
      {order.map((group) => {
        const items = programs.filter((program) => program.group === group);
        const wide = isWideProgramGrid(items.length);
        return (
          <section key={group} className="section-wrap section-space">
            <EditableText
              cmsKey={`programme.group.${group}`}
              value={groupLabels[group]}
              label={`Gruppe ${group}`}
              as="h2"
              className="text-sm uppercase tracking-[0.16em] text-muted-foreground"
            />
            <RevealGroup className={`mt-6 grid ${programColumns(items.length)}`}>
              {items.map((program, index) => (
                <RevealItem key={program.slug} index={index} className="h-full">
                  <ProgramCard program={program} wide={wide} />
                </RevealItem>
              ))}
            </RevealGroup>
            <ul className="mt-6 flex flex-col">
              {editorialPages
                .filter((page) => page.programGroup === group)
                .sort((a, b) => a.title.localeCompare(b.title, "de"))
                .map((page) => (
                  <li key={page.href}>
                    <Link href={page.href} className="inline-flex min-h-11 items-center text-base">
                      {page.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        );
      })}
    </PageFrame>
  );
}
