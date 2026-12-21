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

export function seedFaqs(): PublicFaq[] {
  return faqs.map((item: FaqItem) => ({
    id: `seed-${item.n}`,
    category: blockCategory[item.block],
    question: item.question,
    answer: item.answer,
    praxis: item.praxis,
    source: "redaktion" as const,
  }));
}
