"use client";

import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { brand } from "@/lib/site-content";

export function KontaktDetails() {
  const cms = useCmsOptional();
  const mapsLabel = cms?.text("kontakt.mapsLabel", "Google Maps") ?? "Google Maps";
  const phone = cms?.text("kontakt.phone", brand.phoneDisplay) ?? brand.phoneDisplay;
  const email = cms?.text("kontakt.email", brand.email) ?? brand.email;
  const editing = Boolean(cms?.editMode);

  return (
    <div className="mt-8 space-y-1 text-base leading-relaxed">
      <EditableText cmsKey="kontakt.address" value="ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden" label="Kontakt Adresse" as="p" />
      {editing ? (
        <EditableText cmsKey="kontakt.mapsLabel" value="Google Maps" label="Kontakt Kartenlink" as="p" />
      ) : (
        <p>
          <a href={brand.address.maps} className="inline-flex min-h-11 items-center underline" rel="noopener noreferrer">
            {mapsLabel}
          </a>
        </p>
      )}
      {editing ? (
        <EditableText cmsKey="kontakt.phone" value={brand.phoneDisplay} label="Kontakt Telefon" as="p" />
      ) : (
        <p>
          <a href={brand.phoneHref} className="inline-flex min-h-11 items-center underline">
            {phone}
          </a>
        </p>
      )}
      {editing ? (
        <EditableText cmsKey="kontakt.email" value={brand.email} label="Kontakt E-Mail" as="p" />
      ) : (
        <p>
          <a href={`mailto:${email}`} className="inline-flex min-h-11 items-center underline">
            {email}
          </a>
        </p>
      )}
    </div>
  );
}
