import { NextResponse } from "next/server";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { sanitizeOverrides } from "@/lib/cms/store";
import { summarizeOverrides, diffJson } from "@/lib/cms/diff";
import { readOverrides } from "@/lib/cms/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const denied = await requireAdminSession();
  if (denied) return denied;
  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  const denied = await requireAdminMutation(request, { adminOnly: true });
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { dryRun?: boolean; overrides?: unknown } | null;
  if (!body?.overrides || typeof body.overrides !== "object" || Array.isArray(body.overrides)) {
    return NextResponse.json({ ok: false, error: "JSON-Snapshot fehlt oder ist ungültig." }, { status: 400 });
  }
  const next = sanitizeOverrides(body.overrides);
  const current = await readOverrides();
  return NextResponse.json({
    ok: true,
    dryRun: body.dryRun !== false,
    summary: summarizeOverrides(next),
    diff: diffJson(current, next).filter((line) => line.kind !== "same").slice(0, 80),
    overrides: next,
  });
}
