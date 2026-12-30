import { after, NextResponse } from "next/server";
import { ADMIN_OVERRIDE_MAX_KEYS, ADMIN_PAYLOAD_MAX_BYTES } from "@/lib/cms/constants";
import { appendAutosave, autosaveById, readAutosaves } from "@/lib/cms/autosave-store";
import { writeMergedDraft } from "@/lib/cms/draft-merge";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { clearDraftOverrides, readDraftOverrides, sanitizeOverrides, writeDraftOverrides } from "@/lib/cms/store";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";

function readBaseUpdatedAt(parsed: unknown) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return "";
  const value = (parsed as { baseUpdatedAt?: unknown; updatedAt?: unknown }).baseUpdatedAt;
  if (typeof value === "string" && value) return value;
  const updatedAt = (parsed as { updatedAt?: unknown }).updatedAt;
  return typeof updatedAt === "string" ? updatedAt : "";
}

export async function GET(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (id) {
    const item = await autosaveById(id);
    if (!item) return NextResponse.json({ ok: false, error: "Automatische Speicherung nicht gefunden." }, { status: 404 });
    return NextResponse.json({
      ok: true,
      item: { id: item.id, savedAt: item.savedAt, label: item.label, summary: item.summary },
      snapshot: item.snapshot,
    });
  }
  const draft = await readDraftOverrides();
  const items = await readAutosaves();
  return NextResponse.json({
    ok: true,
    draftUpdatedAt: draft?.updatedAt ?? null,
    items: items.map((item) => ({ id: item.id, savedAt: item.savedAt, label: item.label, summary: item.summary })),
  });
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
  const body = parsed as { discard?: unknown; restoreId?: unknown; checkpoint?: unknown };
  try {
    if (body.discard === true) {
      const current = await readDraftOverrides();
      if (current?.updatedAt) {
        try {
          await appendAutosave(current, "Stand vor Verwerfen", true);
        } catch {
          // Der Entwurf wird trotzdem verworfen.
        }
      }
      await clearDraftOverrides();
      return NextResponse.json({ ok: true, discarded: true });
    }
    if (typeof body.restoreId === "string" && body.restoreId) {
      const item = await autosaveById(body.restoreId);
      if (!item) return NextResponse.json({ ok: false, error: "Automatische Speicherung nicht gefunden." }, { status: 404 });
      const draft = await writeDraftOverrides(item.snapshot);
      if (!draft) return NextResponse.json({ ok: false, error: "Wiederherstellen fehlgeschlagen." }, { status: 409 });
      return NextResponse.json({ ok: true, savedAt: draft.updatedAt, draft, restored: true });
    }
    const rawMaps = parsed as { texts?: unknown; images?: unknown; styles?: unknown };
    const keyCount = [rawMaps.texts, rawMaps.images, rawMaps.styles].reduce<number>((sum, map) => {
      if (!map || typeof map !== "object" || Array.isArray(map)) return sum;
      return sum + Object.keys(map as Record<string, unknown>).length;
    }, 0);
    if (keyCount > ADMIN_OVERRIDE_MAX_KEYS * 3) {
      return NextResponse.json({ ok: false, error: "Zu viele gespeicherte Felder. Bitte später erneut speichern." }, { status: 413 });
    }
    const incoming = sanitizeOverrides(parsed);
    const { draft, merged } = await writeMergedDraft(incoming, readBaseUpdatedAt(parsed));
    after(() => {
      void appendAutosave(draft, "Automatisch gespeichert", body.checkpoint === true);
    });
    return NextResponse.json({ ok: true, savedAt: draft.updatedAt, draft, merged });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Autosave fehlgeschlagen." }, { status: 500 });
  }
}
