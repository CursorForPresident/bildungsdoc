import { brand } from "@/lib/site-content";

const embed =
  "https://www.openstreetmap.org/export/embed.html?bbox=13.7698%2C51.0482%2C13.7898%2C51.0582&layer=mapnik&marker=51.0532249%2C13.7798566";

export function OfficeMap() {
  return (
    <figure className="mt-8 overflow-hidden rounded-3xl border border-border">
      <iframe
        title="Karte: ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden"
        src={embed}
        className="h-64 w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <figcaption className="border-t border-border px-4 py-3 text-sm leading-relaxed">
        ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden.{" "}
        <a href={brand.address.maps} className="underline" rel="noopener noreferrer">
          In Google Maps öffnen
        </a>
      </figcaption>
    </figure>
  );
}
