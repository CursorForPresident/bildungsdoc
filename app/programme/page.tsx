import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { SiteImage } from "@/components/site-image";
import { groupLabels, programs, type ProgramGroup } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Programme",
  description: "Schüleraustausch, Sprachreisen, Auslandsjahr, Work & Travel, Freiwilligenarbeit und Förderung bei bildungsdoc.",
};

const order: ProgramGroup[] = ["schule", "danach", "orientierung"];

export default function ProgrammePage() {
  return (
    <PageFrame>
      <div className="section-wrap py-12 md:py-16">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Programme</p>
        <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
          Auslandsaufenthalte für unterschiedliche Lebensabschnitte.
        </h1>
      </div>
      {order.map((group) => (
        <section key={group} className="section-wrap pb-14">
          <h2 className="text-sm uppercase tracking-[0.16em] text-muted-foreground">{groupLabels[group]}</h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {programs
              .filter((program) => program.group === group)
              .map((program) => (
                <Link key={program.slug} href={`/programme/${program.slug}`} className="group block">
                  <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
                    <SiteImage photo={program.image} className="card-media" sizes="(max-width: 640px) 100vw, 33vw" />
                  </div>
                  <h3 className="mt-4 text-xl font-medium">{program.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{program.summary}</p>
                </Link>
              ))}
          </div>
        </section>
      ))}
    </PageFrame>
  );
}
