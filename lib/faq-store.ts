import { randomBytes } from "node:crypto";
import { containsEuroAmount } from "@/lib/cms/public-safe";
import { readStoredJson, writeStoredJson } from "@/lib/durable-json";
import { isFaqCategory, seedFaqs, type FaqCategoryId, type PublicFaq } from "@/lib/faq-categories";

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

async function readExtra(): Promise<StoredFaq[]> {
  const parsed = await readStoredJson<unknown>("faqs-extra.json");
  if (!Array.isArray(parsed)) return [];
  return parsed.map(sanitize).filter((item): item is StoredFaq => Boolean(item));
}

async function readHidden(): Promise<HiddenFaq> {
  const parsed = await readStoredJson<Partial<HiddenFaq>>("faqs-hidden.json");
  const questions = Array.isArray(parsed?.questions) ? parsed.questions.map((item) => clean(item, 40)).filter(Boolean) : [];
  const praxis = Array.isArray(parsed?.praxis) ? parsed.praxis.map((item) => clean(item, 40)).filter(Boolean) : [];
  return { questions, praxis };
}

export async function readPublicFaqs(): Promise<PublicFaq[]> {
  const [extra, hidden] = await Promise.all([readExtra(), readHidden()]);
  const hiddenQuestions = new Set(hidden.questions);
  const hiddenPraxis = new Set(hidden.praxis);
  const seeded = seedFaqs()
    .filter((item) => !hiddenQuestions.has(item.id))
    .map((item) => (hiddenPraxis.has(item.id) ? { ...item, praxis: undefined } : item));
  return uniqueQuestions([
    ...seeded,
    ...extra
      .filter((item) => !containsEuroAmount(`${item.question} ${item.answer}`))
      .map((item) => ({ ...item, source: "ergaenzung" as const })),
  ]);
}

export async function saveExtraFaq(input: { category?: unknown; question?: unknown; answer?: unknown }) {
  const id = `faq-${randomBytes(6).toString("hex")}`;
  const item = sanitize({ ...input, id });
  if (!item) return null;
  const extra = await readExtra();
  await writeStoredJson("faqs-extra.json", [item, ...extra].slice(0, 200));
  return item;
}

export async function deleteExtraFaq(id: string) {
  if (!/^faq-[a-z0-9]{12}$/.test(id)) return;
  const extra = await readExtra();
  await writeStoredJson(
    "faqs-extra.json",
    extra.filter((item) => item.id !== id),
  );
}

export async function hideSeedFaq(id: string, part: "question" | "praxis") {
  if (!/^seed-\d{1,3}$/.test(id)) return false;
  const hidden = await readHidden();
  const key = part === "praxis" ? "praxis" : "questions";
  if (!hidden[key].includes(id)) hidden[key].push(id);
  await writeStoredJson("faqs-hidden.json", hidden);
  return true;
}
