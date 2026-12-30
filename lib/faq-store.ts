import { randomBytes } from "node:crypto";
import { readOverrides } from "@/lib/cms/store";
import { readCmsJson, writeCmsJson } from "@/lib/durable-json";
import { isFaqCategory, isPlaceholderFaq, limitFaqsPerTopic, seedFaqs, type FaqCategoryId, type PublicFaq } from "@/lib/faq-categories";

type StoredFaq = { id: string; category: FaqCategoryId; question: string; answer: string };
type HiddenFaq = { questions: string[]; praxis: string[] };

function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").trim().slice(0, max);
}

function sanitize(input: unknown): StoredFaq | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Partial<StoredFaq>;
  const category = typeof raw.category === "string" && isFaqCategory(raw.category) ? raw.category : null;
  const question = clean(raw.question, 240);
  const answer = clean(raw.answer, 4000);
  const id = clean(raw.id, 40);
  if (!category || question.length < 8 || answer.length < 8) return null;
  if (!/^faq-[a-z0-9]{12}$/.test(id)) return null;
  return { id, category, question, answer };
}

function uniqueQuestions(items: PublicFaq[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.question.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function extraItems(parsed: unknown): unknown[] {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object" && Array.isArray((parsed as { items?: unknown }).items)) {
    return (parsed as { items: unknown[] }).items;
  }
  return [];
}

async function readExtra(): Promise<StoredFaq[]> {
  const parsed = await readCmsJson<unknown>("faqs-extra.json");
  return extraItems(parsed).map(sanitize).filter((item): item is StoredFaq => Boolean(item));
}

async function writeExtra(items: StoredFaq[]) {
  await writeCmsJson("faqs-extra.json", { items, updatedAt: new Date().toISOString() });
}

async function readHidden(): Promise<HiddenFaq> {
  let parsed = await readCmsJson<Partial<HiddenFaq>>("faqs-hidden.json");
  if (!parsed) {
    await new Promise((resolve) => setTimeout(resolve, 250));
    parsed = await readCmsJson<Partial<HiddenFaq>>("faqs-hidden.json");
  }
  const questions = Array.isArray(parsed?.questions) ? parsed.questions.map((item) => clean(item, 40)).filter(Boolean) : [];
  const praxis = Array.isArray(parsed?.praxis) ? parsed.praxis.map((item) => clean(item, 40)).filter(Boolean) : [];
  return { questions, praxis };
}

async function writeHidden(hidden: HiddenFaq) {
  await writeCmsJson("faqs-hidden.json", { ...hidden, updatedAt: new Date().toISOString() });
}

async function readFaqPool(): Promise<PublicFaq[]> {
  const [extra, hidden] = await Promise.all([readExtra(), readHidden()]);
  const hiddenQuestions = new Set(hidden.questions);
  const hiddenPraxis = new Set(hidden.praxis);
  const seeded = seedFaqs()
    .filter((item) => !hiddenQuestions.has(item.id))
    .map((item) => (hiddenPraxis.has(item.id) ? { ...item, praxis: undefined } : item));
  const hiddenFields = new Set((await readOverrides()).studio.hiddenFields ?? []);
  return uniqueQuestions([
    ...seeded,
    ...extra.map((item) => ({ ...item, topic: item.category, source: "ergaenzung" as const })),
  ]).filter(
    (item) =>
      !hiddenFields.has(`faq.item.${item.id}.q`) &&
      !/CMS Pruefung FAQ/i.test(item.question) &&
      !isPlaceholderFaq(item.question),
  );
}

export async function readPublicFaqs(): Promise<PublicFaq[]> {
  return limitFaqsPerTopic(await readFaqPool());
}

export async function readAdminFaqs(): Promise<PublicFaq[]> {
  return readFaqPool();
}

export async function saveExtraFaq(input: { category?: unknown; question?: unknown; answer?: unknown }) {
  const id = `faq-${randomBytes(6).toString("hex")}`;
  const item = sanitize({ ...input, id });
  if (!item) return null;
  const extra = await readExtra();
  const duplicate = extra.some((entry) => entry.question.trim().toLowerCase() === item.question.trim().toLowerCase());
  const seeded = seedFaqs().some((entry) => entry.question.trim().toLowerCase() === item.question.trim().toLowerCase());
  if (duplicate || seeded) return null;
  await writeExtra([item, ...extra].slice(0, 200));
  return item;
}

export async function updateExtraFaq(input: { id?: unknown; category?: unknown; question?: unknown; answer?: unknown }) {
  const id = clean(input.id, 40);
  const item = sanitize({ ...input, id });
  if (!item) return null;
  const extra = await readExtra();
  if (!extra.some((entry) => entry.id === item.id)) return null;
  const duplicate = extra.some(
    (entry) => entry.id !== item.id && entry.question.trim().toLowerCase() === item.question.trim().toLowerCase(),
  );
  const seeded = seedFaqs().some((entry) => entry.question.trim().toLowerCase() === item.question.trim().toLowerCase());
  if (duplicate || seeded) return null;
  await writeExtra(extra.map((entry) => (entry.id === item.id ? item : entry)));
  return item;
}

export async function deleteExtraFaq(id: string) {
  if (!/^faq-[a-z0-9]{12}$/.test(id)) return null;
  const extra = await readExtra();
  const removed = extra.find((item) => item.id === id) ?? null;
  await writeExtra(extra.filter((item) => item.id !== id));
  return removed;
}

export async function restoreExtraFaq(input: { id?: unknown; category?: unknown; question?: unknown; answer?: unknown }) {
  const item = sanitize(input);
  if (!item) return null;
  const extra = await readExtra();
  if (extra.some((entry) => entry.id === item.id)) return item;
  await writeExtra([item, ...extra].slice(0, 200));
  return item;
}

export async function hideSeedFaq(id: string, part: "question" | "praxis") {
  if (!/^seed-\d{1,3}$/.test(id)) return false;
  const hidden = await readHidden();
  const key = part === "praxis" ? "praxis" : "questions";
  if (!hidden[key].includes(id)) hidden[key].push(id);
  await writeHidden(hidden);
  return true;
}

export async function unhideSeedFaq(id: string, part: "question" | "praxis") {
  if (!/^seed-\d{1,3}$/.test(id)) return false;
  const hidden = await readHidden();
  const key = part === "praxis" ? "praxis" : "questions";
  hidden[key] = hidden[key].filter((item) => item !== id);
  await writeHidden(hidden);
  return true;
}

export function seedFaqById(id: string) {
  return seedFaqs().find((item) => item.id === id) ?? null;
}
