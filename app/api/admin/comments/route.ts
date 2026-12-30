import { after } from "next/server";
import { NextResponse } from "next/server";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { clearComments, createComment, deleteComment, patchComment, readComments, replicateCommentsBackup } from "@/lib/cms/comments-store";
import { ReadonlyStoreError, STORE_READONLY_MESSAGE } from "@/lib/durable-json";

export const dynamic = "force-dynamic";

const NO_STORE = { headers: { "Cache-Control": "no-store" } };

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, ...NO_STORE });
}

function backupComments() {
  after(() => {
    void replicateCommentsBackup();
  });
}

export async function GET() {
  const denied = await requireAdminSession();
  if (denied) return denied;
  const items = await readComments();
  return json({ ok: true, items });
}

export async function POST(request: Request) {
  const denied = await requireAdminMutation(request);
  if (denied) return denied;
  let parsed: unknown = null;
  try {
    parsed = await request.json();
  } catch {
    return json({ ok: false, error: "Ungültige Daten." }, 400);
  }
  try {
    const items = await createComment(parsed);
    if (!items) return json({ ok: false, error: "Kommentar unvollständig." }, 400);
    backupComments();
    return json({ ok: true, items });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return json({ ok: false, error: STORE_READONLY_MESSAGE }, 503);
    }
    return json({ ok: false, error: "Speichern fehlgeschlagen." }, 500);
  }
}

export async function PATCH(request: Request) {
  const denied = await requireAdminMutation(request);
  if (denied) return denied;
  let parsed: unknown = null;
  try {
    parsed = await request.json();
  } catch {
    return json({ ok: false, error: "Ungültige Daten." }, 400);
  }
  const body = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return json({ ok: false, error: "Kommentar fehlt." }, 400);
  try {
    const items = await patchComment(id, { resolved: body.resolved, text: body.text });
    if (!items) return json({ ok: false, error: "Kommentar nicht gefunden." }, 404);
    backupComments();
    return json({ ok: true, items });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return json({ ok: false, error: STORE_READONLY_MESSAGE }, 503);
    }
    return json({ ok: false, error: "Speichern fehlgeschlagen." }, 500);
  }
}

export async function DELETE(request: Request) {
  const denied = await requireAdminMutation(request);
  if (denied) return denied;
  const url = new URL(request.url);
  const clear = url.searchParams.get("all") === "1";
  const id = url.searchParams.get("id") || "";
  try {
    if (clear) {
      const items = await clearComments();
      backupComments();
      return json({ ok: true, items });
    }
    if (!id) return json({ ok: false, error: "Kommentar fehlt." }, 400);
    const items = await deleteComment(id);
    if (!items) return json({ ok: false, error: "Kommentar nicht gefunden." }, 404);
    backupComments();
    return json({ ok: true, items });
  } catch (error) {
    if (error instanceof ReadonlyStoreError) {
      return json({ ok: false, error: STORE_READONLY_MESSAGE }, 503);
    }
    return json({ ok: false, error: "Löschen fehlgeschlagen." }, 500);
  }
}
