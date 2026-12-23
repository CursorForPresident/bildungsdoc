import type { FaqBlockId, FaqItem } from "@/lib/faqs100";
import { faqs } from "@/lib/faqs100";

export const faqCategories = [
  { id: "allgemein", label: "Allgemein" },
  { id: "au-pair", label: "Au Pair" },
  { id: "auslandsfoerderung", label: "Auslandsförderung" },
  { id: "auslandsjahr", label: "Auslandsjahr nach Abitur" },
  { id: "auslandspraktikum", label: "Auslandspraktikum" },
  { id: "freiwilligenarbeit", label: "Freiwilligenarbeit" },
  { id: "work-and-travel", label: "Intelligentes Work & Travel" },
  { id: "kurzprogramme", label: "Kurzprogramme" },
  { id: "schueleraustausch", label: "Schüleraustausch" },
  { id: "schuelersprachreisen", label: "Schülersprachreisen" },
  { id: "sprachreisen-erwachsene", label: "Sprachreisen Erwachsene" },
] as const;

export type FaqCategoryId = (typeof faqCategories)[number]["id"];

const blockCategory: Record<FaqBlockId, FaqCategoryId> = {
  sicherheit: "schueleraustausch",
  gastfamilie: "schueleraustausch",
  schule: "schueleraustausch",
  heimweh: "schueleraustausch",
  organisation: "allgemein",
  betreuung: "schueleraustausch",
  freizeit: "schuelersprachreisen",
  rueckkehr: "auslandsjahr",
  kosten: "auslandsfoerderung",
  kontakt: "allgemein",
};

export type PublicFaq = {
  id: string;
  category: FaqCategoryId;
  topic: string;
  question: string;
  answer: string;
  praxis?: string;
  source: "redaktion" | "ergaenzung";
};

export function categoryLabel(id: FaqCategoryId) {
  return faqCategories.find((item) => item.id === id)?.label ?? "Allgemein";
}

export function isFaqCategory(value: string): value is FaqCategoryId {
  return faqCategories.some((item) => item.id === value);
}

export const FAQ_PER_TOPIC = 6;

export function isPlaceholderFaq(question: string) {
  const value = question.trim();
  return value.length < 8 || /^x{4,}$/i.test(value) || /^frage\s*\d+$/i.test(value);
}

export function limitFaqsPerTopic(items: PublicFaq[], limit = FAQ_PER_TOPIC) {
  const counts = new Map<string, number>();
  return items.filter((item) => {
    const key = item.category;
    const used = counts.get(key) ?? 0;
    if (used >= limit) return false;
    counts.set(key, used + 1);
    return true;
  });
}

export function seedFaqs(): PublicFaq[] {
  return faqs.map((item: FaqItem) => ({
    id: `seed-${item.n}`,
    category: blockCategory[item.block],
    topic: item.block,
    question: item.question,
    answer: item.answer,
    praxis: item.praxis,
    source: "redaktion" as const,
  }));
}
