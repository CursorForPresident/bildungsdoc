export const PIN_COLORS = ["red", "green", "yellow"] as const;
export type PinColor = (typeof PIN_COLORS)[number];

export type CountryPin = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  color: PinColor;
  tags: string[];
};

export type CountriesMapData = {
  enabled: boolean;
  countries: CountryPin[];
};

const ID = /^[a-zA-Z0-9_-]{2,40}$/;

export const DEFAULT_COUNTRIES: CountryPin[] = [
  { id: "ca", name: "Kanada", lat: 56.13, lng: -106.35, color: "green", tags: ["Schüleraustausch"] },
  { id: "us", name: "USA", lat: 37.09, lng: -95.71, color: "green", tags: ["USA Classic", "Praktikum"] },
  { id: "jp", name: "Japan", lat: 36.2, lng: 138.25, color: "yellow", tags: ["Work & Travel"] },
  { id: "au", name: "Australien", lat: -25.27, lng: 133.78, color: "green", tags: ["Work & Travel"] },
  { id: "nz", name: "Neuseeland", lat: -40.9, lng: 174.89, color: "yellow", tags: ["Work & Travel"] },
];

export function emptyCountriesMap(): CountriesMapData {
  return { enabled: false, countries: DEFAULT_COUNTRIES.map((item) => ({ ...item, tags: [...item.tags] })) };
}

function cleanName(value: unknown) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").trim().slice(0, 80);
}

function cleanCoord(value: unknown, min: number, max: number) {
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n * 1000) / 1000));
}

export function sanitizeCountriesMap(input: unknown): CountriesMapData {
  const fallback = emptyCountriesMap();
  if (!input || typeof input !== "object" || Array.isArray(input)) return fallback;
  const raw = input as Record<string, unknown>;
  const countries: CountryPin[] = [];
  const seen = new Set<string>();
  if (Array.isArray(raw.countries)) {
    for (const item of raw.countries) {
      if (countries.length >= 80) break;
      if (!item || typeof item !== "object") continue;
      const row = item as Record<string, unknown>;
      const id = typeof row.id === "string" && ID.test(row.id) ? row.id : null;
      const name = cleanName(row.name);
      const lat = cleanCoord(row.lat, -90, 90);
      const lng = cleanCoord(row.lng, -180, 180);
      const color = PIN_COLORS.includes(row.color as PinColor) ? (row.color as PinColor) : "green";
      if (!id || !name || lat === null || lng === null || seen.has(id)) continue;
      seen.add(id);
      const tags = Array.isArray(row.tags)
        ? row.tags.map(cleanName).filter(Boolean).slice(0, 8)
        : [];
      countries.push({ id, name, lat, lng, color, tags });
    }
  }
  return {
    enabled: raw.enabled === true,
    countries: countries.length > 0 ? countries : fallback.countries,
  };
}

export function projectPin(lat: number, lng: number) {
  return {
    x: ((lng + 180) / 360) * 139,
    y: ((90 - lat) / 180) * 70,
  };
}

export const PIN_FILL: Record<PinColor, string> = {
  red: "#c2410c",
  green: "#15803d",
  yellow: "#ca8a04",
};
