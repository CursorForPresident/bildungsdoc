import { SiteImage } from "@/components/site-image";
import { audiences } from "@/lib/site-content";

export function PhilosophySection() {
  return (
    <section className="section-wrap py-16 md:py-24 lg:py-28">
      <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Für wen wir da sind</p>
      <h2 className="mt-4 max-w-[16ch] font-display text-[clamp(2.1rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.03em]">
        Ein gutes Gefühl für Jugendliche, Eltern und Großeltern.
      </h2>
      <div className="mt-10 grid gap-6 md:grid-cols-2 md:gap-8">
        {audiences.map((audience) => (
          <article key={audience.title} className="group">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl">
              <SiteImage photo={audience.image} className="card-media" sizes="(max-width: 768px) 100vw, 50vw" />
            </div>
            <h3 className="mt-5 text-2xl font-medium tracking-tight">{audience.title}</h3>
            <ul className="mt-4 space-y-3 text-base leading-relaxed text-foreground/80">
              {audience.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{audience.note}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
