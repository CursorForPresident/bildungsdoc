"use client";

import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { brand } from "@/lib/site-content";

export function ContactCtaSection() {
  return (
    <section className="border-t border-border bg-secondary/40">
      <div className="section-wrap section-space">
        <EditableText
          cmsKey="home.contactCta.eyebrow"
          value="Nächster Schritt"
          label="Kontakt-CTA Eyebrow"
          as="p"
          className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
        />
        <EditableText
          cmsKey="home.contactCta.title"
          value="Beratungsgespräch vereinbaren"
          label="Kontakt-CTA Titel"
          as="h2"
          className="mt-3 max-w-[16ch] font-display text-[clamp(1.6rem,4.5vw,3.5rem)] leading-[1.05] tracking-[-0.03em] md:mt-4"
        />
        <EditableText
          cmsKey="home.contactCta.lead"
          value="Kurz das Formular senden oder direkt anrufen. Kostenfreie Beratungen nur mit Termin – in Dresden oder online."
          label="Kontakt-CTA Lead"
          as="p"
          multiline
          className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground md:mt-4 md:text-lg"
        />
        <div className="mt-4 flex flex-col gap-2 sm:mt-8 sm:flex-row sm:gap-3" data-fab-clear>
          <Link href="/kontakt" className="btn btn-solid w-full sm:w-auto">
            Formular öffnen
          </Link>
          <a href={brand.phoneHref} className="btn border border-border w-full sm:w-auto">
            Anrufen · {brand.phoneDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
