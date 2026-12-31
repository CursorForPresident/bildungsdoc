import { randomBytes } from "node:crypto";
import { deletePublicJson, readPrivateJson, readSealedJson, readStoredJson, writePrivateJson } from "@/lib/durable-json";

export type ContactInquiry = {
  id: string;
  createdAt: string;
  name: string;
  place: string;
  email: string;
  phone: string;
  mode: string;
  topic: string;
  message: string;
};

const FILE = "contact-inbox.json";
const MAX_ITEMS = 200;

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").trim().slice(0, max);
}

export function parseContactInquiry(input: Record<string, unknown> | null): Omit<ContactInquiry, "id" | "createdAt"> | null {
  if (!input) return null;
  const name = clean(input.name, 80);
  const place = clean(input.place, 80);
  const email = clean(input.email, 120).toLowerCase();
  const phone = clean(input.phone, 40).replace(/[^\d+()/.-\s\u2010-\u2015]/g, "").trim();
  const mode = clean(input.mode, 20);
  const topic = clean(input.topic, 40);
  const message = clean(input.message, 4000);
  if (input.kind !== "catalog" && (name.length < 2 || place.length < 2 || phone.length < 6 || message.length < 8)) return null;
  if (input.kind === "catalog" && name.length < 2) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (input.kind === "catalog") {
    const street = clean(input.street, 80);
    const city = clean(input.city, 80);
    if (street.length < 3 || city.length < 3) return null;
    return {
      name,
      place: city,
      email,
      phone: phone.length >= 6 ? phone : "Katalog",
      mode: "Katalog",
      topic: "Katalog",
      message: `Katalogbestellung. Straße: ${street}. Ort: ${city}.`,
    };
  }
  if (mode !== "Dresden" && mode !== "Online") return null;
  if (topic !== "Ausland" && topic !== "Berufsorientierung" && topic !== "Abbruch") return null;
  return { name, place, email, phone, mode, topic, message };
}

function asInbox(parsed: unknown): ContactInquiry[] {
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is ContactInquiry => Boolean(item) && typeof item === "object" && typeof (item as ContactInquiry).id === "string");
}

export async function readContactInbox(): Promise<ContactInquiry[]> {
  const privateItems = asInbox(await readPrivateJson<unknown>(FILE));
  if (privateItems.length > 0) return privateItems;
  const sealedItems = asInbox(await readSealedJson<unknown>(FILE));
  if (sealedItems.length > 0) return sealedItems;
  const legacy = asInbox(await readStoredJson<unknown>(FILE));
  if (legacy.length === 0) return [];
  try {
    await writePrivateJson(FILE, legacy);
    await deletePublicJson(FILE);
  } catch {
    // Lesen bleibt möglich, auch wenn die Umspeicherung gerade scheitert.
  }
  return legacy;
}

export async function saveContactInquiry(input: Omit<ContactInquiry, "id" | "createdAt">) {
  const item: ContactInquiry = {
    ...input,
    id: `inq-${randomBytes(6).toString("hex")}`,
    createdAt: new Date().toISOString(),
  };
  const current = await readContactInbox();
  await writePrivateJson(FILE, [item, ...current].slice(0, MAX_ITEMS));
  await deletePublicJson(FILE);
  return item;
}
