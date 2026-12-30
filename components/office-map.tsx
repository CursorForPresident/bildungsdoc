"use client";

import { useState } from "react";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { brand } from "@/lib/site-content";

const embed =
  "https://www.openstreetmap.org/export/embed.html?bbox=13.7698%2C51.0482%2C13.7898%2C51.0582&layer=mapnik&marker=51.0532249%2C13.7798566";

export function OfficeMap() {
  const cms = useCmsOptional();
  const [consented, setConsented] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const caption = cms?.text("kontakt.mapCaption", "ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden.") ?? "ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden.";
  const mapsHref = cms?.text("kontakt.mapsHref", brand.address.maps) ?? brand.address.maps;

  return (
    <figure className="mt-8 overflow-hidden rounded-3xl border border-border" data-fab-clear>
      {allowed ? (
        <iframe
          title={caption}
          src={embed}
          className="h-64 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="flex min-h-40 flex-col items-start justify-center gap-3 bg-secondary px-5 py-5">
          <EditableText
            cmsKey="kontakt.mapNotice"
            value="Die Karte lädt Inhalte von OpenStreetMap. Dabei wird Ihre IP-Adresse an OpenStreetMap übermittelt."
            label="Karte Hinweis"
            as="p"
            multiline
            className="text-sm leading-relaxed"
          />
          <label className="flex items-start gap-2 text-sm leading-relaxed">
            <input
              type="checkbox"
              className="form-check mt-1"
              checked={consented}
              onChange={(event) => setConsented(event.target.checked)}
            />
            <EditableText cmsKey="kontakt.mapConsent" value="Ich bin einverstanden, dass die Karte von OpenStreetMap geladen wird." label="Karte Einwilligung" as="span" />
          </label>
          {cms?.editMode ? (
            <EditableText cmsKey="kontakt.mapLoad" value="Karte laden" label="Karte laden" as="span" className="btn btn-solid" />
          ) : (
            <button
              type="button"
              className="btn btn-solid"
              disabled={!consented}
              onClick={() => {
                if (!consented) return;
                setAllowed(true);
              }}
            >
              {cms?.text("kontakt.mapLoad", "Karte laden") ?? "Karte laden"}
            </button>
          )}
        </div>
      )}
      <figcaption className="border-t border-border px-4 py-3 text-sm leading-relaxed">
        <EditableText cmsKey="kontakt.mapCaption" value="ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden." label="Karte Bildunterschrift" as="span" />{" "}
        <EditableCta cmsKey="kontakt.mapOpen" href={mapsHref} label="In Google Maps öffnen" external className="underline" />
      </figcaption>
    </figure>
  );
}
