"use client";

import { useEffect, useState } from "react";
import { CountriesMapView } from "@/components/countries-map-view";
import { adminHeaders } from "@/lib/cms/client";
import {
  PIN_COLORS,
  emptyCountriesMap,
  sanitizeCountriesMap,
  type CountriesMapData,
  type PinColor,
} from "@/lib/cms/countries-map";

export function CountriesMapAdmin() {
  const [data, setData] = useState<CountriesMapData>(emptyCountriesMap());
  const [status, setStatus] = useState("Laden …");

  useEffect(() => {
    void fetch("/api/admin/countries-map")
      .then((response) => response.json())
      .then((body: { ok?: boolean; data?: unknown; error?: string }) => {
        if (!body.ok) {
          setStatus(body.error || "Karte konnte nicht geladen werden.");
          return;
        }
        setData(sanitizeCountriesMap(body.data));
        setStatus("");
      })
      .catch(() => setStatus("Karte konnte nicht geladen werden."));
  }, []);

  async function save() {
    setStatus("Speichern …");
    const response = await fetch("/api/admin/countries-map", {
      method: "PUT",
      headers: adminHeaders(),
      body: JSON.stringify(data),
    });
    const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; data?: unknown } | null;
    if (!response.ok || !body?.ok) {
      setStatus(body?.error || "Speichern fehlgeschlagen.");
      return;
    }
    setData(sanitizeCountriesMap(body.data));
    setStatus("Länderkarte gespeichert.");
  }

  return (
    <section className="mt-8 grid gap-6">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Länderkarte</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Baustein für später. Die öffentliche Ansicht bleibt aus, bis du sie freigibst. Auf der Startseite erscheint sie nicht.
        </p>
      </div>
      <label className="flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={data.enabled}
          onChange={(event) => setData((prev) => ({ ...prev, enabled: event.target.checked }))}
        />
        Öffentliche Kartenansicht unter /laenderkarte freigeben
      </label>
      <CountriesMapView data={data} />
      <div className="grid gap-3">
        {data.countries.map((country, index) => (
          <div key={country.id} className="grid gap-2 rounded-3xl border border-border p-4 md:grid-cols-2">
            <label className="grid gap-1 text-sm">
              Land
              <input
                value={country.name}
                onChange={(event) =>
                  setData((prev) => ({
                    ...prev,
                    countries: prev.countries.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, name: event.target.value } : item,
                    ),
                  }))
                }
                className="min-h-11 rounded-2xl border border-border px-3"
              />
            </label>
            <label className="grid gap-1 text-sm">
              Pin-Farbe
              <select
                value={country.color}
                onChange={(event) =>
                  setData((prev) => ({
                    ...prev,
                    countries: prev.countries.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, color: event.target.value as PinColor } : item,
                    ),
                  }))
                }
                className="min-h-11 rounded-2xl border border-border px-3"
              >
                {PIN_COLORS.map((color) => (
                  <option key={color} value={color}>
                    {color === "red" ? "Rot" : color === "green" ? "Grün" : "Gelb"}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm">
              Breite
              <input
                type="number"
                value={country.lat}
                onChange={(event) =>
                  setData((prev) => ({
                    ...prev,
                    countries: prev.countries.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, lat: Number(event.target.value) } : item,
                    ),
                  }))
                }
                className="min-h-11 rounded-2xl border border-border px-3"
              />
            </label>
            <label className="grid gap-1 text-sm">
              Länge
              <input
                type="number"
                value={country.lng}
                onChange={(event) =>
                  setData((prev) => ({
                    ...prev,
                    countries: prev.countries.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, lng: Number(event.target.value) } : item,
                    ),
                  }))
                }
                className="min-h-11 rounded-2xl border border-border px-3"
              />
            </label>
            <label className="grid gap-1 text-sm md:col-span-2">
              Programm-Tags, mit Komma getrennt
              <input
                value={country.tags.join(", ")}
                onChange={(event) =>
                  setData((prev) => ({
                    ...prev,
                    countries: prev.countries.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, tags: event.target.value.split(",").map((tag) => tag.trim()).filter(Boolean) }
                        : item,
                    ),
                  }))
                }
                className="min-h-11 rounded-2xl border border-border px-3"
              />
            </label>
            <button
              type="button"
              className="justify-self-start rounded-full border border-border px-3 py-1 text-sm"
              onClick={() =>
                setData((prev) => ({
                  ...prev,
                  countries: prev.countries.filter((_, itemIndex) => itemIndex !== index),
                }))
              }
            >
              Land löschen
            </button>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-full border border-border px-4 py-2 text-sm"
          onClick={() =>
            setData((prev) => ({
              ...prev,
              countries: [
                ...prev.countries,
                {
                  id: `c${Date.now().toString(36)}`,
                  name: "Neues Land",
                  lat: 51,
                  lng: 10,
                  color: "green",
                  tags: [],
                },
              ],
            }))
          }
        >
          + Land
        </button>
        <button type="button" className="rounded-full border border-primary bg-primary px-4 py-2 text-sm text-white" onClick={() => void save()}>
          Karte speichern
        </button>
      </div>
      {status ? <p className="text-sm">{status}</p> : null}
    </section>
  );
}
