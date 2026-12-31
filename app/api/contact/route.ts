import { NextResponse } from "next/server";
import { assertSameOrigin, clientIp } from "@/lib/cms/auth";
import { parseContactInquiry, saveContactInquiry } from "@/lib/contact-inbox";
import { sendContactMail } from "@/lib/contact-mail";
import { rememberHit } from "@/lib/durable-json";
import { verifyChallenge } from "@/lib/guard";


export const dynamic = "force-dynamic";
export const revalidate = 0;
const hits = new Map<string, number[]>();

function tooMany(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 5) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

export async function POST(request: Request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "Ungültige Herkunft." }, { status: 403 });
  }
  const ip = clientIp(request);
  let allowed = false;
  try {
    allowed = await rememberHit(`contact:${ip}`, 5, 10 * 60 * 1000);
  } catch {
    return NextResponse.json({ ok: false, error: "Schutz ist vorübergehend nicht erreichbar." }, { status: 503 });
  }
  if (tooMany(ip) || !allowed) {
    return NextResponse.json({ ok: false, error: "Bitte kurz warten und erneut senden." }, { status: 429 });
  }

  const lengthHeader = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(lengthHeader) && lengthHeader > 16_000) {
    return NextResponse.json({ ok: false, error: "Anfrage zu groß." }, { status: 413 });
  }
  const raw = await request.text();
  if (raw.length > 16_000) {
    return NextResponse.json({ ok: false, error: "Anfrage zu groß." }, { status: 413 });
  }
  let body: Record<string, unknown> | null = null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    body = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null;
  } catch {
    body = null;
  }
  const error = await verifyChallenge(body ?? {});
  if (error) return NextResponse.json({ ok: false, error }, { status: 400 });

  if (!body || (body.kind !== "contact" && body.kind !== "catalog")) {
    return NextResponse.json({ ok: true });
  }
  if (body.privacy !== true && body.privacy !== "true" && body.privacy !== "on") {
    return NextResponse.json({ ok: false, error: "Bitte die Datenschutzhinweise bestätigen." }, { status: 400 });
  }

  const inquiry = parseContactInquiry(body);
  if (!inquiry) {
    return NextResponse.json({ ok: false, error: "Bitte alle Pflichtfelder prüfen." }, { status: 400 });
  }

  try {
    const saved = await saveContactInquiry(inquiry);
    let mailed = false;
    try {
      mailed = await sendContactMail(saved);
    } catch {
      mailed = false;
    }
    return NextResponse.json({ ok: true, stored: true, mailed });
  } catch (error) {
    const message = error instanceof Error ? error.message.replace(/vercel_blob_rw_[a-z0-9_]+/gi, "Token").slice(0, 180) : "unknown";
    console.error("contact-store", message);
    return NextResponse.json(
      { ok: false, error: "Die Anfrage konnte gerade nicht gespeichert werden. Bitte anrufen oder per E-Mail schreiben." },
      { status: 503 },
    );
  }
}
