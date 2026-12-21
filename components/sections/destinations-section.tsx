"use client";

import { EditableText } from "@/components/cms/editable-text";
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
        <EditableText
          cmsKey="home.destinations.eyebrow"
          value="Zielländer"
          label="Zielländer Eyebrow"
          as="p"
          className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
        />
        <EditableText
          cmsKey="home.destinations.title"
          value="Die Länder, die die Beratung nennt."
          label="Zielländer Titel"
          as="h2"
          multiline
          className="mt-4 max-w-[16ch] font-display text-[clamp(2.1rem,5vw,4rem)] leading-[1.02] tracking-[-0.03em]"
        />
        <EditableText
          cmsKey="home.destinations.lead"
          value="Kanada und Australien stehen als beliebte Zielländer. Neuseeland und Japan als Beispiele beim Working-Holiday-Visum, die USA bei Praktika und beim Fulbright-Programm."
          label="Zielländer Lead"
          as="p"
          multiline
          className="mt-4 max-w-2xl text-base leading-relaxed text-foreground/80"
        />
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
        <EditableText
          cmsKey="home.destinations.note"
          value="Die Linien starten in Berlin. Beratung gibt es in Dresden oder online. Praktika nennt die Seite außerdem Europa und Ozeanien, ohne einzelne Städte."
          label="Zielländer Hinweis"
          as="p"
          multiline
          className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground"
        />
      </div>
    </section>
  );
}
