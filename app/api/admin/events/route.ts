import { NextResponse } from "next/server";
import { requireAdminMutation, requireAdminSession } from "@/lib/cms/guard";
import { eventsToCsv, eventsToIcs, parseEventsCsv, parseEventsIcs, sanitizeEvents } from "@/lib/cms/events";
import { readOverrides } from "@/lib/cms/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const denied = await requireAdminSession();
  if (denied) return denied;
  const format = new URL(request.url).searchParams.get("format") === "csv" ? "csv" : "ics";
  const events = (await readOverrides()).studio.events;
  if (format === "csv") {
    return new NextResponse(eventsToCsv(events), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  return new NextResponse(eventsToIcs(events), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const denied = await requireAdminMutation(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { text?: string; name?: string } | null;
  const text = typeof body?.text === "string" ? body.text : "";
  if (!text.trim()) return NextResponse.json({ ok: false, error: "Datei ist leer." }, { status: 400 });
  const parsed = body?.name?.toLowerCase().endsWith(".csv") || text.includes("durationMin") ? parseEventsCsv(text) : parseEventsIcs(text);
  const events = sanitizeEvents(parsed);
  if (events.length === 0) return NextResponse.json({ ok: false, error: "Keine gültigen Termine gefunden." }, { status: 400 });
  return NextResponse.json({ ok: true, events });
}
