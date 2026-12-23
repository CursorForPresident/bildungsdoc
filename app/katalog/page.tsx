import type { Metadata } from "next";
import Link from "next/link";
import { CatalogOrderForm } from "@/components/catalog-order-form";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { FlowButton } from "@/components/ui/flow-button";
import { editorialMenu } from "@/lib/editorial-pages";
import { brand, catalog } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Katalog",
  description: "Gratis bildungsdoc® Katalog zu Ausland, Persönlichkeit und Zukunft bestellen oder online lesen.",
  alternates: { canonical: "/katalog" },
  openGraph: {
    title: "Katalog",
    description: "Gratis bildungsdoc® Katalog zu Ausland, Persönlichkeit und Zukunft bestellen oder online lesen.",
    url: "/katalog",
  },
};

const nextSteps = [
  {
    title: "Informieren",
    text: "Ideen sammeln, wie Leben privat und beruflich selbst gestaltet werden kann.",
  },
  {
    title: "Auswählen",
    text: "Was reizt – ohne Druck. Einen persönlichen Wunschzettel zusammenstellen.",
  },
  {
    title: "Beraten lassen",
    text: "Im Termin wird aus Ideen ein konkreter, passender Weg.",
  },
] as const;

export default function KatalogPage() {
  return (
    <PageFrame>
      <div className="section-wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-start">
        <div>
          <EditableText cmsKey="katalog.eyebrow" value="Katalog" label="Katalog Eyebrow" as="p" className="text-xs uppercase tracking-[0.18em] text-muted-foreground" />
          <EditableText cmsKey="katalog.title" value={catalog.title} label="Katalog Titel" as="h1" multiline className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]" />
          <EditableText cmsKey="katalog.lead" value={catalog.lead} label="Katalog Einleitung" as="p" multiline className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground" />
          <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-3xl">
            <EditableImage cmsKey="katalog.image" photo={catalog.image} label="Katalog Cover" sizes="(max-width: 1024px) 100vw, 50vw" className="absolute inset-0" />
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={catalog.epaperUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn border border-border"
            >
              Als ePaper lesen
            </a>
            <Link href="/beratung" className="btn border border-primary bg-primary text-white">
              {brand.ctaShort}
            </Link>
          </div>
        </div>

        <div className="rounded-3xl bg-secondary/60 p-4 min-[390px]:p-6 md:p-8">
          <EditableText cmsKey="katalog.orderTitle" value="Gratis Katalog bestellen" label="Katalog Bestellung Titel" as="h2" className="text-xl font-medium" />
          <EditableText cmsKey="katalog.orderLead" value={`Bestellformular – gratis ${brand.name} Katalog. Versand nur auf Anfrage.`} label="Katalog Bestellung Text" as="p" multiline className="mt-2 text-sm leading-relaxed text-muted-foreground" />
          <div className="mt-6">
            <CatalogOrderForm />
          </div>
        </div>
      </div>

      <section className="border-t border-border">
        <div className="section-wrap section-space">
          <EditableText cmsKey="katalog.chapters" value="Im Katalog" label="Katalog Kapitel Titel" as="h2" className="font-display text-[clamp(1.8rem,4vw,2.8rem)] tracking-[-0.03em]" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {editorialMenu("katalog").map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="flex min-h-24 items-end rounded-3xl border border-border p-5 text-lg">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="border-t border-border">
        <div className="section-wrap section-space">
          <EditableText cmsKey="katalog.next" value="Der Katalog ist da – wie geht's weiter?" label="Katalog nächste Schritte" as="h2" multiline className="font-display text-[clamp(1.8rem,4vw,2.8rem)] tracking-[-0.03em]" />
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {nextSteps.map((step, index) => (
              <li key={step.title}>
                <p className="text-xs tracking-[0.14em] text-muted-foreground">0{index + 1}</p>
                <EditableText cmsKey={`katalog.step.${index}.title`} value={step.title} label={`Katalog Schritt ${index + 1} Titel`} as="h3" className="mt-3 text-lg font-medium" />
                <EditableText cmsKey={`katalog.step.${index}.text`} value={step.text} label={`Katalog Schritt ${index + 1} Text`} as="p" multiline className="mt-2 text-base leading-relaxed text-muted-foreground" />
              </li>
            ))}
          </ol>
          <FlowButton href="/beratung" text={brand.ctaShort} className="mt-10 w-full sm:w-auto" />
        </div>
      </section>
    </PageFrame>
  );
}
