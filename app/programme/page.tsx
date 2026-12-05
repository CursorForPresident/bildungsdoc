import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { isWideProgramGrid, ProgramCard, programColumns } from "@/components/program-card";
import { RevealGroup, RevealItem } from "@/components/reveal";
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
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Programme</p>
        <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
          Auslandsaufenthalte für unterschiedliche Lebensabschnitte.
        </h1>
      </div>
      {order.map((group) => {
        const items = programs.filter((program) => program.group === group);
        const wide = isWideProgramGrid(items.length);
        return (
          <section key={group} className="section-wrap section-space">
            <h2 className="text-sm uppercase tracking-[0.16em] text-muted-foreground">{groupLabels[group]}</h2>
            <RevealGroup className={`mt-6 grid ${programColumns(items.length)}`}>
              {items.map((program, index) => (
                <RevealItem key={program.slug} index={index} className="h-full">
                  <ProgramCard program={program} wide={wide} />
                </RevealItem>
              ))}
            </RevealGroup>
          </section>
        );
      })}
    </PageFrame>
  );
}
