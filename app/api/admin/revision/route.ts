import { NextResponse } from "next/server";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { readOverrides, readPreviousOverrides, writeOverrides } from "@/lib/cms/store";
import { appendRevision, readRevisions, revisionById } from "@/lib/cms/revisions-store";
import { appendSnapshot } from "@/lib/cms/snapshots-store";
import { diffJson } from "@/lib/cms/diff";
import { revalidateCms } from "@/lib/cms/revalidate-cms";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  const against = url.searchParams.get("against");
  const previous = await readPreviousOverrides();
  const items = await readRevisions();
  if (id) {
    const revision = await revisionById(id);
    if (!revision) return NextResponse.json({ ok: false, error: "Revision nicht gefunden." }, { status: 404 });
    const current = against === "current" ? await readOverrides() : previous ?? (await readOverrides());
    return NextResponse.json({
      ok: true,
      revision: { id: revision.id, savedAt: revision.savedAt, label: revision.label, summary: revision.summary },
      diff: diffJson(revision.snapshot, current),
    });
  }
  return NextResponse.json({
    ok: true,
    hasPrevious: Boolean(previous?.updatedAt),
    previousUpdatedAt: previous?.updatedAt ?? null,
    items: items.map((item) => ({ id: item.id, savedAt: item.savedAt, label: item.label, summary: item.summary })),
  });
}

export async function PUT(request: Request) {
  const denied = await requireAdminMutation(request, { adminOnly: true });
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as { restore?: boolean; id?: string } | null;
  const current = await readOverrides();

  try {
    if (body?.id) {
      const revision = await revisionById(body.id);
      if (!revision) return NextResponse.json({ ok: false, error: "Revision nicht gefunden." }, { status: 404 });
      await appendSnapshot(current, "Snapshot vor Wiederherstellung");
      const overrides = await writeOverrides(revision.snapshot);
      if (!overrides) return NextResponse.json({ ok: false, error: "Wiederherstellen fehlgeschlagen." }, { status: 409 });
      await appendRevision(overrides, `Wiederhergestellt ${revision.id}`);
      revalidateCms(overrides, current);
      return NextResponse.json({ ok: true, overrides });
    }

    const previous = await readPreviousOverrides();
    if (!previous) {
      return NextResponse.json({ ok: false, error: "Keine vorherige Speicherung vorhanden." }, { status: 404 });
    }
    await appendSnapshot(current, "Snapshot vor Wiederherstellung");
    const overrides = await writeOverrides(previous);
    if (!overrides) return NextResponse.json({ ok: false, error: "Wiederherstellen fehlgeschlagen." }, { status: 409 });
    await appendRevision(overrides, "Letzte Speicherung");
    revalidateCms(overrides, current);
    return NextResponse.json({ ok: true, overrides });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return NextResponse.json({ ok: false, error: STORE_READONLY_MESSAGE }, { status: 503 });
    }
    return NextResponse.json({ ok: false, error: "Wiederherstellen fehlgeschlagen." }, { status: 500 });
  }
}
