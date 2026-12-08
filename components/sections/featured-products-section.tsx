import Link from "next/link";
import { isWideProgramGrid, ProgramCard, programColumns } from "@/components/program-card";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { groupLabels, programs } from "@/lib/site-content";

const featured = programs.filter((program) => program.group !== "orientierung" && program.slug !== "usa-classic");

export function FeaturedProductsSection() {
  const wide = isWideProgramGrid(featured.length);

  return (
    <section id="programme" className="section-space">
      <div className="section-wrap">
        <RevealGroup>
          <RevealItem index={0}>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Programme</p>
            <h2 className="mt-4 max-w-[16ch] font-display text-[clamp(2.1rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.03em]">
              Während der Schulzeit und danach.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Gemeinsam finden wir heraus, welches Programm zu Zielen, Lebenssituation und Zukunftsplänen passt.
            </p>
          </RevealItem>
          <div className={`mt-10 grid ${programColumns(featured.length)}`}>
            {featured.map((program, index) => (
              <RevealItem key={program.slug} index={index + 1} className="h-full">
                <ProgramCard program={program} wide={wide} />
              </RevealItem>
            ))}
          </div>
          <RevealItem index={1} className="mt-10 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
              Dazu {groupLabels.orientierung}: Studium oder Ausbildung, Arbeitswelt von morgen und Auslandsförderung.
            </p>
            <Link href="/programme" className="btn btn-solid w-full sm:w-auto">
              Alle Programme
            </Link>
          </RevealItem>
        </RevealGroup>
      </div>
    </section>
  );
}
