"use client";

import { useState } from "react";
import { EditableText } from "@/components/cms/editable-text";
import { PIN_FILL, projectPin, type CountriesMapData, type CountryPin } from "@/lib/cms/countries-map";

export function CountriesMapView({ data }: { data: CountriesMapData }) {
  const [active, setActive] = useState<CountryPin | null>(data.countries[0] ?? null);

  return (
    <div className="grid gap-4">
      <div className="relative overflow-hidden rounded-3xl bg-[#ececec] px-1 py-2">
        <img
          alt=""
          src="/maps/world-dots.svg"
          width={139}
          height={70}
          className="block h-auto w-full max-w-full select-none"
        />
        <svg viewBox="-3 -4 145 78" className="absolute inset-0 h-full w-full">
          {data.countries.map((country) => {
            const pin = projectPin(country.lat, country.lng);
            return (
              <circle
                key={country.id}
                cx={pin.x}
                cy={pin.y}
                r={active?.id === country.id ? 2.2 : 1.5}
                fill={PIN_FILL[country.color]}
                className="cursor-pointer"
                onClick={() => setActive(country)}
              >
                <title>{country.name}</title>
              </circle>
            );
          })}
        </svg>
      </div>
      {active ? (
        <div className="rounded-3xl border border-border p-4">
          <EditableText cmsKey={`map.country.${active.id}.name`} value={active.name} label="Land Name" as="p" className="text-lg font-medium" />
          {active.tags.length > 0 ? (
            <EditableText cmsKey={`map.country.${active.id}.tags`} value={active.tags.join(" · ")} label="Land Tags" as="p" className="mt-1 text-sm text-muted-foreground" />
          ) : (
            <EditableText cmsKey="map.noTag" value="Noch kein Programm-Tag." label="Länderkarte ohne Tag" as="p" className="mt-1 text-sm text-muted-foreground" />
          )}
        </div>
      ) : null}
      <ul className="flex flex-wrap gap-2">
        {data.countries.map((country) => (
          <li key={country.id}>
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-3 py-2 text-sm"
              onClick={() => setActive(country)}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIN_FILL[country.color] }} />
              <EditableText cmsKey={`map.country.${country.id}.name`} value={country.name} label="Land Name" as="span" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
