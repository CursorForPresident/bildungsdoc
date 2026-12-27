import { NextResponse } from "next/server";
import { ADMIN_PAYLOAD_MAX_BYTES } from "@/lib/cms/constants";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { sanitizeOverrides, writeDraftOverrides } from "@/lib/cms/store";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";


export const dynamic = "force-dynamic";
export const revalidate = 0;
export async function GET() {
  const denied = await requireAdminSession();
  if (denied) return denied;
  return NextResponse.json({ ok: true });
}

export async function PUT(request: Request) {
  const denied = await requireAdminMutation(request);
  if (denied) return denied;
  const raw = await request.text();
  if (raw.length > ADMIN_PAYLOAD_MAX_BYTES) {
    return NextResponse.json({ ok: false, error: "Payload zu groß." }, { status: 413 });
  }
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return NextResponse.json({ ok: false, error: "Ungültige Daten." }, { status: 400 });
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return NextResponse.json({ ok: false, error: "Ungültige Daten." }, { status: 400 });
  }
  try {
    const draft = await writeDraftOverrides(sanitizeOverrides(parsed));
    return NextResponse.json({ ok: true, savedAt: draft.updatedAt });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Autosave fehlgeschlagen." }, { status: 500 });
  }
}
