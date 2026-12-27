import { NextResponse } from "next/server";
import { EDIT_LOCK_MS } from "@/lib/cms/constants";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { readAdminRole } from "@/lib/cms/auth";
import { readEditLock, writeEditLock } from "@/lib/cms/store";


export const dynamic = "force-dynamic";
export const revalidate = 0;
export async function GET() {
  const denied = await requireAdminSession();
  if (denied) return denied;
  return NextResponse.json({ ok: true, lock: await readEditLock(), role: await readAdminRole() });
}

export async function PUT(request: Request) {
  const denied = await requireAdminMutation(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { holder?: string; label?: string; release?: boolean } | null;
  const holder = typeof body?.holder === "string" ? body.holder.slice(0, 80) : "";
  if (!holder) return NextResponse.json({ ok: false, error: "Lock-Kennung fehlt." }, { status: 400 });
  const existing = await readEditLock();
  if (existing && existing.holder !== holder && !body?.release) {
    return NextResponse.json({ ok: true, locked: true, lock: existing });
  }
  const lock = body?.release
    ? null
    : { holder, label: (body?.label || "Bearbeitung").slice(0, 40), until: new Date(Date.now() + EDIT_LOCK_MS).toISOString() };
  await writeEditLock(lock);
  return NextResponse.json({ ok: true, locked: false, lock });
}
