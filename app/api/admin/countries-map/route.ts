import { NextResponse } from "next/server";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { readCountriesMap, writeCountriesMap } from "@/lib/cms/countries-map-store";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";

export async function GET() {
  const denied = await requireAdminSession();
  if (denied) return denied;
  const data = await readCountriesMap();
  return NextResponse.json({ ok: true, data });
}

export async function PUT(request: Request) {
  const denied = await requireAdminMutation(request);
  if (denied) return denied;
  let parsed: unknown = null;
  try {
    parsed = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Ungültige Daten." }, { status: 400 });
  }
  try {
    const data = await writeCountriesMap(parsed);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
