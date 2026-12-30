"use client";

import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { brand } from "@/lib/site-content";

export function KontaktDetails() {
  const cms = useCmsOptional();
  const mapsLabel = cms?.text("kontakt.mapsLabel", "Google Maps") ?? "Google Maps";
  const mapsHref = cms?.text("kontakt.mapsHref", brand.address.maps) ?? brand.address.maps;
  const phone = cms?.text("kontakt.phone", brand.phoneDisplay) ?? brand.phoneDisplay;
  const email = cms?.text("kontakt.email", brand.email) ?? brand.email;
  return (
    <div className="mt-8 flex flex-col items-start gap-1 text-base leading-relaxed">
      <EditableText cmsKey="kontakt.address" value="ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden" label="Kontakt Adresse" as="p" />
      <EditableCta cmsKey="kontakt.mapsLabel" href={mapsHref} label={mapsLabel} external className="inline-flex min-h-11 items-center underline" />
      <EditableCta cmsKey="kontakt.phone" href={brand.phoneHref} label={phone} className="inline-flex min-h-11 items-center underline" />
      <EditableCta cmsKey="kontakt.email" href={`mailto:${email}`} label={email} className="inline-flex min-h-11 items-center underline" />
    </div>
  );
}
