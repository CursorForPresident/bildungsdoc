import { NextResponse } from "next/server";
import { assertSameOrigin, checkIpRateLimit, clientIp } from "@/lib/cms/auth";
import { rememberHit } from "@/lib/durable-json";
import { verifyChallenge } from "@/lib/guard";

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
  const rate = checkIpRateLimit(`contact:${ip}`);
  let allowed = false;
  try {
    allowed = await rememberHit(`contact:${ip}`, 5, 10 * 60 * 1000);
  } catch {
    return NextResponse.json({ ok: false, error: "Schutz ist vorübergehend nicht erreichbar." }, { status: 503 });
  }
  if (rate.blocked || tooMany(ip) || !allowed) {
    return NextResponse.json({ ok: false, error: "Bitte kurz warten und erneut senden." }, { status: 429 });
  }
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const error = await verifyChallenge(body ?? {});
  if (error) return NextResponse.json({ ok: false, error }, { status: 400 });
  return NextResponse.json({ ok: true });
}
