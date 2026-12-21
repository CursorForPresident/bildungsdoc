import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { EditableText } from "@/components/cms/editable-text";
import { OfficeMap } from "@/components/office-map";
import { PageFrame } from "@/components/page-frame";
import { brand } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Beratungstermin bei bildungsdoc in Dresden oder online anfragen. ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden.",
  alternates: { canonical: "/kontakt" },
};

export default function KontaktPage() {
  return (
    <PageFrame>
      <div className="section-wrap grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <EditableText cmsKey="kontakt.eyebrow" value="Kontakt" label="Kontakt Eyebrow" as="p" className="text-xs uppercase tracking-[0.18em] text-muted-foreground" />
          <EditableText
            cmsKey="kontakt.title"
            value="Beratungstermin buchen"
            label="Kontakt Titel"
            as="h1"
            className="mt-4 font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.02] tracking-[-0.03em]"
          />
          <EditableText
            cmsKey="kontakt.lead"
            value="Kostenfreie Beratungen nur mit Terminvereinbarung, im Büro Dresden oder online."
            label="Kontakt Hinweis"
            as="p"
            className="mt-4 text-lg"
          />
          <div className="mt-8 space-y-1 text-base leading-relaxed">
            <p>ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden</p>
            <p>
              <a href={brand.address.maps} className="inline-flex min-h-11 items-center underline" rel="noopener noreferrer">
                Google Maps
              </a>
            </p>
            <p>
              <a href={brand.phoneHref} className="inline-flex min-h-11 items-center underline">
                {brand.phoneDisplay}
              </a>
            </p>
            <p>
              <a href={`mailto:${brand.email}`} className="inline-flex min-h-11 items-center underline">
                {brand.email}
              </a>
            </p>
          </div>
          <OfficeMap />
        </div>
        <ContactForm />
      </div>
    </PageFrame>
  );
}
