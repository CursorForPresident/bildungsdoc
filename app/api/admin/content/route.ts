import { NextResponse } from "next/server";
import { ADMIN_PAYLOAD_MAX_BYTES } from "@/lib/cms/constants";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";
import { readDraftOverrides, readOverrides, sanitizeOverrides, StaleSaveError, writeDraftOverrides, writeOverrides } from "@/lib/cms/store";
import { appendRevisions } from "@/lib/cms/revisions-store";
import { appendSnapshot } from "@/lib/cms/snapshots-store";
import { revalidateCms } from "@/lib/cms/revalidate-cms";
import { collectUnapprovedEmbeds } from "@/lib/cms/gdpr";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const NO_STORE = { "Cache-Control": "no-store" };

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
    { headers: NO_STORE },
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

  const body = sanitizeOverrides(parsed);
  const baseUpdatedAt = typeof (parsed as { updatedAt?: unknown }).updatedAt === "string" ? (parsed as { updatedAt: string }).updatedAt : undefined;
  const embedValues = [
    ...Object.values(body.texts),
    ...body.sitePages.flatMap((page) => [page.lead, page.title]),
    ...Object.values(body.pages).flatMap((blocks) => blocks.flatMap((block) => [block.text, block.href, block.answer])),
  ];
  const embeds = collectUnapprovedEmbeds(embedValues, body.studio.approvedEmbeds);

  try {
    const previous = await readOverrides();
    await appendSnapshot(previous, "Snapshot vor Speicherung");
    const overrides = await writeOverrides(body, baseUpdatedAt ?? previous.updatedAt);
    await Promise.all([
      writeDraftOverrides(overrides),
      appendRevisions([
        { snapshot: previous, label: "Stand vor Speicherung" },
        { snapshot: overrides, label: "Speicherung" },
      ]),
    ]);
    revalidateCms(overrides, previous);
    return NextResponse.json({ ok: true, overrides, gdprEmbeds: embeds }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof StaleSaveError) {
      return NextResponse.json(
        { ok: false, error: "Ein neuerer Stand liegt bereits vor. Bitte neu laden.", overrides: error.current },
        { status: 409, headers: NO_STORE },
      );
    }
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
