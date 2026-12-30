"use client";

import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";

const CTA_TITLE = "Bereit für ein kostenfreies, unverbindliches Erstgespräch - in Dresden oder online?";
const CTA_TEXT = "Erstgespräch in Dresden oder online.";
const CTA_BUTTON = "Erstgespräch";

export function ContactCtaSection() {
  const cms = useCmsOptional();
  const box = (
    <>
      <EditableText cmsKey="home.contactCta.form" value={CTA_TITLE} label="Kontakt-CTA Titel" as="h2" multiline className="w-full font-display text-[clamp(1.7rem,4.5vw,2.6rem)] font-medium leading-[1.12] tracking-[-0.03em]" />
      <EditableText cmsKey="home.contactCta.text" value={CTA_TEXT} label="Kontakt-CTA Text" as="p" className="mt-3 text-sm leading-snug sm:text-base" />
      <span className="btn-glass mt-6 inline-flex">
        <EditableText cmsKey="home.contactCta.button" value={CTA_BUTTON} label="Kontakt-CTA Button" as="span" />
      </span>
    </>
  );
  return (
    <section className="border-t border-border bg-secondary/40" data-cms-section="contact-cta">
      <div className="section-wrap section-space flex justify-center">
        {cms?.editMode ? (
          <div className="mx-auto block w-full max-w-3xl rounded-3xl border border-border bg-secondary px-5 py-10 text-center shadow-sm sm:px-10 sm:py-14" data-fab-clear>
            {box}
          </div>
        ) : (
          <Link href="/kontakt" className="mx-auto block w-full max-w-3xl rounded-3xl border border-border bg-secondary px-5 py-10 text-center shadow-sm sm:px-10 sm:py-14" data-fab-clear>
            {box}
          </Link>
        )}
      </div>
    </section>
  );
}
