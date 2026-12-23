"use client";

import { useState } from "react";
import { brand } from "@/lib/site-content";

const embed =
  "https://www.openstreetmap.org/export/embed.html?bbox=13.7698%2C51.0482%2C13.7898%2C51.0582&layer=mapnik&marker=51.0532249%2C13.7798566";

export function OfficeMap() {
  const [consented, setConsented] = useState(false);
  const [allowed, setAllowed] = useState(false);

  return (
    <figure className="mt-8 overflow-hidden rounded-3xl border border-border" data-fab-clear>
      {allowed ? (
        <iframe
          title="Karte: ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden"
          src={embed}
          className="h-64 w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <div className="flex min-h-40 flex-col items-start justify-center gap-3 bg-secondary px-5 py-5">
          <p className="text-sm leading-relaxed">
            Die Karte lädt Inhalte von OpenStreetMap. Dabei wird Ihre IP-Adresse an OpenStreetMap übermittelt.
          </p>
          <label className="flex items-start gap-2 text-sm leading-relaxed">
            <input
              type="checkbox"
              className="form-check mt-1"
              checked={consented}
              onChange={(event) => setConsented(event.target.checked)}
            />
            Ich bin einverstanden, dass die Karte von OpenStreetMap geladen wird.
          </label>
          <button
            type="button"
            className="btn btn-solid"
            disabled={!consented}
            onClick={() => {
              if (!consented) return;
              setAllowed(true);
            }}
          >
            Karte laden
          </button>
        </div>
      )}
      <figcaption className="border-t border-border px-4 py-3 text-sm leading-relaxed">
        ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden.{" "}
        <a href={brand.address.maps} className="underline" rel="noopener noreferrer">
          In Google Maps öffnen
        </a>
      </figcaption>
    </figure>
  );
}
