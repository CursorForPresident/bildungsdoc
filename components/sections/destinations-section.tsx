import { WorldMap, type MapStop } from "@/components/ui/map";

const origin: MapStop = { label: "Berlin", lat: 52.52, lng: 13.405 };

const destinations: MapStop[] = [
  { label: "Kanada", lat: 56.130366, lng: -106.346771 },
  { label: "USA", lat: 37.09024, lng: -95.712891 },
  { label: "Japan", lat: 36.204824, lng: 138.252924 },
  { label: "Australien", lat: -25.274398, lng: 133.775136 },
  { label: "Neuseeland", lat: -40.900557, lng: 174.885971 },
];

export function DestinationsSection() {
  return (
    <section className="section-space" aria-labelledby="ziellander">
      <div className="section-wrap">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Zielländer</p>
        <h2
          id="ziellander"
          className="mt-4 max-w-[16ch] font-display text-[clamp(2.1rem,5vw,4rem)] leading-[1.02] tracking-[-0.03em]"
        >
          Die Länder, die die Beratung nennt.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/80">
          Kanada und Australien stehen als beliebte Zielländer. Neuseeland und Japan als Beispiele beim
          Working-Holiday-Visum, die USA bei Praktika und beim Fulbright-Programm.
        </p>
        <div className="mt-8 overflow-hidden rounded-3xl bg-secondary">
          <WorldMap origin={origin} destinations={destinations} />
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">
          {destinations.map((stop) => (
            <li key={stop.label} className="rounded-full bg-secondary px-3 py-2 text-sm">
              {stop.label}
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Die Linien starten in Berlin. Beratung gibt es in Dresden oder online. Praktika nennt die Seite außerdem
          Europa und Ozeanien, ohne einzelne Städte.
        </p>
      </div>
    </section>
  );
}
