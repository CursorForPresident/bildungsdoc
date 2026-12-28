import type { PublicFaq } from "@/lib/faq-categories";

type ExtraFaq = {
  id: string;
  category: PublicFaq["category"];
  question: string;
  answer: string;
};

export function mergeFaqRecords(input: {
  seeded: PublicFaq[];
  extra: ExtraFaq[];
  hiddenQuestions: string[];
  hiddenPraxis: string[];
  deletedExtraIds: string[];
}): PublicFaq[] {
  const hiddenQuestions = new Set(input.hiddenQuestions);
  const hiddenPraxis = new Set(input.hiddenPraxis);
  const deletedExtraIds = new Set(input.deletedExtraIds);
  const seeded = input.seeded
    .filter((item) => !hiddenQuestions.has(item.id))
    .map((item) => (hiddenPraxis.has(item.id) ? { ...item, praxis: undefined } : item));
  return [
    ...seeded,
    ...input.extra
      .filter((item) => !deletedExtraIds.has(item.id))
      .map((item) => ({ ...item, topic: item.category, source: "ergaenzung" as const })),
  ];
}
