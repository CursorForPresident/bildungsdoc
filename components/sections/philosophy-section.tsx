import { Fold } from "@/components/fold";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { SiteImage } from "@/components/site-image";
import { audiences } from "@/lib/site-content";

export function PhilosophySection() {
  return (
    <section className="section-space">
      <div className="section-wrap">
        <RevealGroup>
          <RevealItem index={0}>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Für wen wir da sind</p>
            <h2 className="mt-4 max-w-[16ch] font-display text-[clamp(2.1rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.03em]">
              Ein gutes Gefühl für Jugendliche, Eltern und Großeltern.
            </h2>
          </RevealItem>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {audiences.map((audience, index) => (
              <RevealItem key={audience.title} index={index + 1} className="h-full">
                <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-secondary">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <SiteImage
                      photo={audience.image}
                      className="card-media absolute inset-0"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                  <div className="flex flex-1 flex-col px-5">
                    <h3 className="pt-5 text-2xl font-medium tracking-tight">{audience.title}</h3>
                    <p className="mt-2 text-base leading-relaxed text-foreground/80">{audience.note}</p>
                    <Fold title="Was das bedeutet">
                      <ul className="space-y-3 text-base leading-relaxed text-foreground/80">
                        {audience.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    </Fold>
                  </div>
                </article>
              </RevealItem>
            ))}
          </div>
        </RevealGroup>
      </div>
    </section>
  );
}
