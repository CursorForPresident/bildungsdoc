import { NextResponse } from "next/server";
import { readCountriesMap } from "@/lib/cms/countries-map-store";

export async function GET() {
  const data = await readCountriesMap();
  if (!data.enabled) {
    return NextResponse.json({ ok: false, error: "Nicht gefunden." }, { status: 404 });
  }
  return NextResponse.json({
    ok: true,
    data: {
      enabled: true,
      countries: data.countries,
    },
  });
}
