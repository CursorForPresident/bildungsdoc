import Link from "next/link";
import { SiteImage } from "@/components/site-image";
import { groupLabels, programs } from "@/lib/site-content";

const featured = programs.filter((program) => program.group !== "orientierung");

export function FeaturedProductsSection() {
  return (
    <section id="programme" className="section-wrap py-8 pb-20 md:py-12 md:pb-28">
      <div className="max-w-3xl">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Programme</p>
        <h2 className="mt-4 font-display text-[clamp(2.1rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.03em]">
          Während der Schulzeit und danach.
        </h2>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
          Ob während der Schulzeit oder nach Schulende: Gemeinsam finden wir heraus, welches Programm zu Zielen, Lebenssituation und Zukunftsplänen passt.
        </p>
      </div>
      <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((program) => (
          <Link key={program.slug} href={`/programme/${program.slug}`} className="group block">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-secondary">
              <SiteImage photo={program.image} className="card-media" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
            </div>
            <p className="mt-4 text-xs uppercase tracking-[0.16em] text-muted-foreground">{program.kicker}</p>
            <h3 className="mt-2 text-xl font-medium leading-snug">{program.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{program.summary}</p>
          </Link>
        ))}
      </div>
      <div className="mt-10 flex flex-col gap-3 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
          Dazu {groupLabels.orientierung}: Studium oder Ausbildung, Arbeitswelt von morgen und Auslandsförderung.
        </p>
        <Link href="/programme" className="btn btn-solid w-full sm:w-auto">
          Alle Programme
        </Link>
      </div>
    </section>
  );
}
