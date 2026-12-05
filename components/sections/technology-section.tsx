import { Fold } from "@/components/fold";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { competencies, pillars } from "@/lib/site-content";

export function TechnologySection() {
  return (
    <section className="bg-foreground text-background">
      <div className="section-wrap section-space">
        <RevealGroup>
          <RevealItem index={0}>
            <p className="text-xs uppercase tracking-[0.18em] text-white/60">Drei Gedanken</p>
            <h2 className="mt-4 max-w-[14ch] font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
              Ausland. Persönlichkeit. Zukunft.
            </h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">
              Ein Auslandsaufenthalt ist keine Auszeit vom Leben. Er ist ein Schritt hinein ins eigene Leben.
            </p>
          </RevealItem>
          <div className="mt-12 grid gap-4 lg:grid-cols-3">
            {pillars.map((pillar, index) => (
              <RevealItem key={pillar.index} index={index + 1} className="h-full">
                <article className="flex h-full flex-col rounded-3xl bg-white/10 px-5">
                  <p className="pt-5 font-display text-4xl tracking-[-0.04em] text-white/35">{pillar.index}</p>
                  <h3 className="mt-3 text-2xl font-medium">{pillar.title}</h3>
                  <p className="mt-3 leading-relaxed text-white/80">{pillar.means}</p>
                  <div className="text-white/75">
                    <Fold title="Was dazugehört">
                      <p className="leading-relaxed text-white/70">{pillar.expect}</p>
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
              <h2 className="max-w-[18ch] font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] tracking-[-0.03em]">
                Sozialkompetenzen für die Arbeitswelt von morgen.
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
                Gute Schulnoten und Fachwissen bleiben wichtig. Allein reichen sie häufig nicht mehr aus.
              </p>
            </RevealItem>
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {competencies.map((item, index) => (
                <RevealItem key={item.title} index={index + 1} className="h-full">
                  <article className="h-full rounded-3xl bg-secondary px-5">
                    <h3 className="pt-5 text-xl font-medium">{item.title}</h3>
                    <p className="py-4 leading-relaxed text-foreground/75">{item.text}</p>
                  </article>
                </RevealItem>
              ))}
            </div>
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
