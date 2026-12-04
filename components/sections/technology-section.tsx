import { competencies, pillars } from "@/lib/site-content";

export function TechnologySection() {
  return (
    <section className="bg-foreground text-background">
      <div className="section-wrap py-16 md:py-24 lg:py-28">
        <p className="text-xs uppercase tracking-[0.18em] text-white/60">Drei Gedanken</p>
        <h2 className="mt-4 max-w-[14ch] font-display text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
          Ausland. Persönlichkeit. Zukunft.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">
          Ein Auslandsaufenthalt ist keine Auszeit vom Leben. Er ist ein Schritt hinein ins eigene Leben. Drei Gedanken bestimmen die Beratung.
        </p>
        <div className="mt-12 grid gap-10 lg:grid-cols-3 lg:gap-8">
          {pillars.map((pillar) => (
            <article key={pillar.index}>
              <p className="font-display text-4xl tracking-[-0.04em] text-white/35">{pillar.index}</p>
              <h3 className="mt-3 text-2xl font-medium">{pillar.title}</h3>
              <p className="mt-4 leading-relaxed text-white/80">{pillar.means}</p>
              <p className="mt-3 leading-relaxed text-white/60">{pillar.expect}</p>
            </article>
          ))}
        </div>
      </div>
      <div className="bg-background text-foreground">
        <div className="section-wrap py-16 md:py-24">
          <h2 className="max-w-[18ch] font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] tracking-[-0.03em]">
            Sozialkompetenzen für die Arbeitswelt von morgen.
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Gute Schulnoten und Fachwissen bleiben wichtig. Allein reichen sie in einer sich schnell verändernden Arbeitswelt häufig nicht mehr aus.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {competencies.map((item) => (
              <article key={item.title} className="rounded-3xl bg-secondary p-6 md:p-8">
                <h3 className="text-xl font-medium">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-foreground/75">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
