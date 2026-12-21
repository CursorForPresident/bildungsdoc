import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { rememberNonce } from "@/lib/durable-json";

const WINDOW_MS = 10 * 60 * 1000;
const used = new Map<string, number>();

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET ?? "";
  if (value.length >= 32) return value;
  if (process.env.NODE_ENV !== "production") return "dev-only-bildungsdoc-guard-secret-32";
  return "";
}

function sign(payload: string) {
  const key = secret();
  if (!key) return "";
  return createHmac("sha256", key).update(payload).digest("hex");
}

function same(a: string, b: string) {
  if (!a || a.length !== b.length) return false;
  try {
    return timingSafeEqual(Buffer.from(a), Buffer.from(b));
  } catch {
    return false;
  }
}

export function issueChallenge() {
  const a = randomInt(2, 9);
  const b = randomInt(1, 8);
  const exp = Date.now() + WINDOW_MS;
  const nonce = randomInt(1_000_000, 9_999_999).toString();
  const payload = `${a}.${b}.${exp}.${nonce}`;
  return { a, b, exp, nonce, sig: sign(payload) };
}

export async function verifyChallenge(input: {
  a?: unknown;
  b?: unknown;
  exp?: unknown;
  nonce?: unknown;
  sig?: unknown;
  answer?: unknown;
  startedAt?: unknown;
  company?: unknown;
}) {
  if (!secret()) return "Schutz ist nicht konfiguriert.";
  if (typeof input.company === "string" && input.company.trim()) return "Anfrage abgelehnt.";
  const a = Number(input.a);
  const b = Number(input.b);
  const exp = Number(input.exp);
  const answer = Number(input.answer);
  const startedAt = Number(input.startedAt);
  const nonce = typeof input.nonce === "string" ? input.nonce : "";
  const sig = typeof input.sig === "string" ? input.sig : "";
  if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(exp)) return "Aufgabe ungültig.";
  if (!/^\d{7}$/.test(nonce)) return "Aufgabe ungültig.";
  if (!same(sig, sign(`${a}.${b}.${exp}.${nonce}`))) return "Aufgabe ungültig.";
  if (Date.now() > exp || used.has(nonce)) return "Aufgabe abgelaufen. Bitte neu laden.";
  if (!Number.isFinite(startedAt) || Date.now() - startedAt < 4000) return "Bitte kurz prüfen und erneut senden.";
  if (answer !== a + b) return "Die Rechenaufgabe stimmt nicht.";
  used.set(nonce, exp);
  if (used.size > 5000) {
    const now = Date.now();
    for (const [key, until] of used) {
      if (until < now) used.delete(key);
    }
  }
  try {
    const claimed = await rememberNonce(nonce, exp);
    if (claimed === "used") return "Aufgabe abgelaufen. Bitte neu laden.";
  } catch {
    used.delete(nonce);
    return "Schutz ist vorübergehend nicht erreichbar. Bitte später erneut senden.";
  }
  return null;
}
