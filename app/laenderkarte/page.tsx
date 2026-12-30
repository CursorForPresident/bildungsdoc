import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditableText } from "@/components/cms/editable-text";
import { CountriesMapView } from "@/components/countries-map-view";
import { PageFrame } from "@/components/page-frame";
import { isAdminAuthenticated } from "@/lib/cms/auth";
import { readCountriesMap } from "@/lib/cms/countries-map-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { resolvePageMetadata } = await import("@/lib/page-meta");
  const meta = await resolvePageMetadata("/laenderkarte", "Länderkarte", "Interaktive Übersicht der hinterlegten Länder von bildungsdoc.");
  return { ...meta, robots: { index: false, follow: false } };
}

export default async function CountriesMapPage() {
  const [data, admin] = await Promise.all([readCountriesMap(), isAdminAuthenticated()]);
  if (!data.enabled && !admin) notFound();
  return (
    <PageFrame>
      <article className="section-wrap py-10">
        <EditableText cmsKey="map.eyebrow" value="Baustein" label="Länderkarte Dachzeile" as="p" className="text-xs uppercase tracking-[0.18em] text-muted-foreground" />
        <EditableText cmsKey="map.title" value="Länderkarte" label="Länderkarte Titel" as="h1" className="mt-3 w-full font-display text-4xl tracking-[-0.03em]" />
        <EditableText cmsKey="map.lead" value="Interaktive Übersicht der hinterlegten Länder. Die Startseite bleibt unverändert." label="Länderkarte Einleitung" as="p" multiline className="mt-3 w-full text-sm leading-relaxed text-muted-foreground" />
        {!data.enabled ? (
          <EditableText cmsKey="map.preview" value="Vorschau für die Redaktion. Öffentlich ist die Karte noch ausgeschaltet." label="Länderkarte Vorschau" as="p" className="mt-4 rounded-2xl border border-border bg-secondary px-4 py-3 text-sm" />
        ) : null}
        <div className="mt-8">
          <CountriesMapView data={data} />
        </div>
      </article>
    </PageFrame>
  );
}
