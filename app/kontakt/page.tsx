import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { EditableText } from "@/components/cms/editable-text";
import { KontaktDetails } from "@/components/kontakt-details";
import { OfficeMap } from "@/components/office-map";
import { PageFrame } from "@/components/page-frame";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Beratungstermin bei bildungsdoc in Dresden oder online anfragen. ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden.",
  alternates: { canonical: "/kontakt" },
  openGraph: {
    title: "Kontakt",
    description: "Beratungstermin bei bildungsdoc in Dresden oder online anfragen. ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden.",
    url: "/kontakt",
  },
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
          <KontaktDetails />
          <OfficeMap />
        </div>
        <ContactForm />
      </div>
    </PageFrame>
  );
}
