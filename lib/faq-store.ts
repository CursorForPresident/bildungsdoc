import { randomBytes } from "node:crypto";
import { containsEuroAmount } from "@/lib/cms/public-safe";
import { unwrapCmsList } from "@/lib/cms/cms-persist";
import { readCmsJson, writeCmsJson } from "@/lib/durable-json";
import { isFaqCategory, isPlaceholderFaq, limitFaqsPerTopic, seedFaqs, type FaqCategoryId, type PublicFaq } from "@/lib/faq-categories";
import { mergeFaqRecords } from "@/lib/faq-merge";

type StoredFaq = { id: string; category: FaqCategoryId; question: string; answer: string };
type HiddenFaq = { questions: string[]; praxis: string[]; extra: string[] };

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
  const parsed = await readCmsJson<unknown>("faqs-extra.json");
  return unwrapCmsList(parsed).map(sanitize).filter((item): item is StoredFaq => Boolean(item));
}

async function readHidden(): Promise<HiddenFaq> {
  const parsed = await readCmsJson<Partial<HiddenFaq>>("faqs-hidden.json");
  const questions = Array.isArray(parsed?.questions) ? parsed.questions.map((item) => clean(item, 40)).filter(Boolean) : [];
  const praxis = Array.isArray(parsed?.praxis) ? parsed.praxis.map((item) => clean(item, 40)).filter(Boolean) : [];
  const extra = Array.isArray(parsed?.extra) ? parsed.extra.map((item) => clean(item, 40)).filter(Boolean) : [];
  return { questions, praxis, extra };
}

async function readFaqPool(): Promise<PublicFaq[]> {
  const [extra, hidden] = await Promise.all([readExtra(), readHidden()]);
  return uniqueQuestions(
    mergeFaqRecords({
      seeded: seedFaqs(),
      extra: extra.filter((item) => !containsEuroAmount(`${item.question} ${item.answer}`)),
      hiddenQuestions: hidden.questions,
      hiddenPraxis: hidden.praxis,
      deletedExtraIds: hidden.extra,
    }),
  ).filter((item) => !/CMS Pruefung FAQ/i.test(item.question) && !isPlaceholderFaq(item.question));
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
  if (containsEuroAmount(`${item.question} ${item.answer}`)) return null;
  const extra = await readExtra();
  const duplicate = extra.some((entry) => entry.question.trim().toLowerCase() === item.question.trim().toLowerCase());
  const seeded = seedFaqs().some((entry) => entry.question.trim().toLowerCase() === item.question.trim().toLowerCase());
  if (duplicate || seeded) return null;
  await writeCmsJson(
    "faqs-extra.json",
    [item, ...extra.filter((entry) => !containsEuroAmount(`${entry.question} ${entry.answer}`))].slice(0, 200),
  );
  return item;
}

export async function updateExtraFaq(input: { id?: unknown; category?: unknown; question?: unknown; answer?: unknown }) {
  const id = clean(input.id, 40);
  const item = sanitize({ ...input, id });
  if (!item) return null;
  if (containsEuroAmount(`${item.question} ${item.answer}`)) return null;
  const extra = await readExtra();
  if (!extra.some((entry) => entry.id === item.id)) return null;
  const duplicate = extra.some(
    (entry) => entry.id !== item.id && entry.question.trim().toLowerCase() === item.question.trim().toLowerCase(),
  );
  const seeded = seedFaqs().some((entry) => entry.question.trim().toLowerCase() === item.question.trim().toLowerCase());
  if (duplicate || seeded) return null;
  await writeCmsJson(
    "faqs-extra.json",
    extra.map((entry) => (entry.id === item.id ? item : entry)),
  );
  return item;
}

export async function deleteExtraFaq(id: string) {
  if (!/^faq-[a-z0-9]{12}$/.test(id)) return null;
  const extra = await readExtra();
  const removed = extra.find((item) => item.id === id) ?? null;
  await writeCmsJson(
    "faqs-extra.json",
    extra.filter((item) => item.id !== id),
  );
  const hidden = await readHidden();
  if (!hidden.extra.includes(id)) hidden.extra.push(id);
  await writeCmsJson("faqs-hidden.json", hidden);
  return removed;
}

export async function restoreExtraFaq(input: { id?: unknown; category?: unknown; question?: unknown; answer?: unknown }) {
  const item = sanitize(input);
  if (!item) return null;
  if (containsEuroAmount(`${item.question} ${item.answer}`)) return null;
  const extra = await readExtra();
  const hidden = await readHidden();
  hidden.extra = hidden.extra.filter((entry) => entry !== item.id);
  await writeCmsJson("faqs-hidden.json", hidden);
  if (extra.some((entry) => entry.id === item.id)) return item;
  await writeCmsJson("faqs-extra.json", [item, ...extra].slice(0, 200));
  return item;
}

export async function hideSeedFaq(id: string, part: "question" | "praxis") {
  if (!/^seed-\d{1,3}$/.test(id)) return false;
  const hidden = await readHidden();
  const key = part === "praxis" ? "praxis" : "questions";
  if (!hidden[key].includes(id)) hidden[key].push(id);
  await writeCmsJson("faqs-hidden.json", hidden);
  return true;
}

export async function unhideSeedFaq(id: string, part: "question" | "praxis") {
  if (!/^seed-\d{1,3}$/.test(id)) return false;
  const hidden = await readHidden();
  const key = part === "praxis" ? "praxis" : "questions";
  hidden[key] = hidden[key].filter((item) => item !== id);
  await writeCmsJson("faqs-hidden.json", hidden);
  return true;
}

export function seedFaqById(id: string) {
  return seedFaqs().find((item) => item.id === id) ?? null;
}
