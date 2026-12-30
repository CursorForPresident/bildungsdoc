import { emptyCountriesMap, sanitizeCountriesMap, type CountriesMapData } from "@/lib/cms/countries-map";
import { readCmsJson, writeCmsJson } from "@/lib/durable-json";

export async function readCountriesMap(): Promise<CountriesMapData> {
  const parsed = await readCmsJson<CountriesMapData>("countries-map.json");
  return parsed ? sanitizeCountriesMap(parsed) : emptyCountriesMap();
}

export async function writeCountriesMap(input: unknown) {
  const clean = sanitizeCountriesMap(input);
  await writeCmsJson("countries-map.json", { ...clean, updatedAt: new Date().toISOString() });
  return clean;
}
