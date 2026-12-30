import { after, NextResponse } from "next/server";
import { ADMIN_OVERRIDE_MAX_KEYS, ADMIN_PAYLOAD_MAX_BYTES } from "@/lib/cms/constants";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";
import { mergeIncomingWithLatest, readCmsStores } from "@/lib/cms/draft-merge";
import { clearDraftOverrides, readDraftOverrides, readOverrides, sanitizeOverrides, writeOverrides } from "@/lib/cms/store";
import { appendRevisions } from "@/lib/cms/revisions-store";
import { appendSnapshot } from "@/lib/cms/snapshots-store";
import { revalidateCms } from "@/lib/cms/revalidate-cms";
import { collectUnapprovedEmbeds } from "@/lib/cms/gdpr";
import { collectBlockEmbedValues } from "@/lib/cms/page-blocks";

export async function GET() {
  const denied = await requireAdminSession();
  if (denied) return denied;
  const overrides = await readOverrides();
  const draft = await readDraftOverrides();
  return NextResponse.json(
    {
      ok: true,
      overrides,
      draft: draft && draft.updatedAt && overrides.updatedAt && draft.updatedAt > overrides.updatedAt ? draft : null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PUT(request: Request) {
  const denied = await requireAdminMutation(request);
  if (denied) return denied;

  const lengthHeader = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(lengthHeader) && lengthHeader > ADMIN_PAYLOAD_MAX_BYTES) {
    return NextResponse.json({ ok: false, error: "Payload zu groß." }, { status: 413 });
  }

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

  const rawMaps = parsed as { texts?: unknown; images?: unknown; styles?: unknown };
  const keyCount = [rawMaps.texts, rawMaps.images, rawMaps.styles].reduce<number>((sum, map) => {
    if (!map || typeof map !== "object" || Array.isArray(map)) return sum;
    return sum + Object.keys(map as Record<string, unknown>).length;
  }, 0);
  if (keyCount > ADMIN_OVERRIDE_MAX_KEYS * 3) {
    return NextResponse.json({ ok: false, error: "Zu viele gespeicherte Felder. Bitte später erneut speichern." }, { status: 413 });
  }

  const incoming = sanitizeOverrides(parsed);
  const baseUpdatedAt =
    parsed && typeof parsed === "object" && "baseUpdatedAt" in parsed && typeof (parsed as { baseUpdatedAt?: unknown }).baseUpdatedAt === "string"
      ? (parsed as { baseUpdatedAt: string }).baseUpdatedAt
      : "";
  const body = incoming;
  const embedValues = [
    ...Object.values(body.texts),
    ...body.sitePages.flatMap((page) => [page.lead, page.title]),
    ...Object.values(body.pages).flatMap((blocks) => collectBlockEmbedValues(blocks)),
  ];
  const embeds = collectUnapprovedEmbeds(embedValues, body.studio.approvedEmbeds);

  try {
    let stores = await readCmsStores();
    let previous = stores.published;
    let mergedSave = mergeIncomingWithLatest(body, baseUpdatedAt, stores);
    let toWrite = mergedSave.body;
    let overrides = await writeOverrides(toWrite, stores.published.updatedAt || "");
    for (let attempt = 0; !overrides && attempt < 3; attempt += 1) {
      stores = await readCmsStores();
      previous = stores.published;
      mergedSave = mergeIncomingWithLatest(body, baseUpdatedAt, stores);
      toWrite = mergedSave.body;
      overrides = await writeOverrides(toWrite, stores.published.updatedAt || "");
    }
    if (!overrides) {
      return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen. Bitte erneut speichern.", overrides: previous }, { status: 409 });
    }
    const mergedEmbeds = collectUnapprovedEmbeds(
      [
        ...Object.values(toWrite.texts),
        ...toWrite.sitePages.flatMap((page) => [page.lead, page.title]),
        ...Object.values(toWrite.pages).flatMap((blocks) => collectBlockEmbedValues(blocks)),
      ],
      toWrite.studio.approvedEmbeds,
    );
    await clearDraftOverrides();
    after(() => {
      void (async () => {
        await appendSnapshot(previous, "Snapshot vor Speicherung");
        await appendRevisions([
          { snapshot: previous, label: "Stand vor Speicherung" },
          { snapshot: overrides, label: "Speicherung" },
        ]);
        revalidateCms(overrides, previous);
      })();
    });
    return NextResponse.json({
      ok: true,
      overrides,
      gdprEmbeds: mergedEmbeds.length > 0 ? mergedEmbeds : embeds,
      merged: mergedSave.merged || body !== incoming,
    });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    if (error instanceof Error && error.message === "STORE_VERIFY") {
      return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen. Der neue Stand ist noch nicht lesbar." }, { status: 500 });
    }
    return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
