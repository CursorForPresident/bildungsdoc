"use client";

import { CardShell } from "@/components/cms/card-shell";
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
    <section id="ziellander" className="section-space" aria-label="Zielländer" data-cms-section="ziellander">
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
          className="mt-3 w-full font-display text-[clamp(1.7rem,5vw,4rem)] leading-[1.02] tracking-[-0.03em] md:mt-4"
        />
        <EditableText
          cmsKey="home.destinations.lead"
          value="Kanada und Australien stehen als beliebte Zielländer. Neuseeland und Japan als Beispiele beim Working-Holiday-Visum, die USA bei Praktika und beim Fulbright-Programm."
          label="Zielländer Lead"
          as="p"
          multiline
          className="mt-3 w-full text-base leading-relaxed text-foreground/80 md:mt-4"
        />
        <CardShell cardKey="card.home.destinations.map" className="mt-4 overflow-hidden rounded-2xl bg-[#ececec] px-1 py-2 md:mt-8 md:rounded-3xl md:px-2 md:py-3">
          <WorldMap origin={origin} destinations={destinations} />
        </CardShell>
        <ul className="mt-4 flex flex-wrap gap-2">
          {destinations.map((stop) => (
            <li key={stop.label} className="rounded-full bg-secondary px-3 py-2 text-sm">
              <EditableText cmsKey={`home.destinations.${stop.label}`} value={stop.label} label={`Ziel ${stop.label}`} as="span" />
            </li>
          ))}
        </ul>
        <EditableText
          cmsKey="home.destinations.note"
          value="Die Linien starten in Berlin. Beratung gibt es in Dresden oder online. Praktika nennt die Seite außerdem Europa und Ozeanien, ohne einzelne Städte."
          label="Zielländer Hinweis"
          as="p"
          multiline
          className="mt-4 w-full text-sm leading-relaxed text-muted-foreground"
        />
      </div>
    </section>
  );
}
