import { FAQ_PER_TOPIC, type FaqCategoryId, type PublicFaq } from "@/lib/faq-categories";

export const categoryBySlug: Record<string, FaqCategoryId> = {
  schuelersprachreisen: "schuelersprachreisen",
  schueleraustausch: "schueleraustausch",
  kurzprogramme: "kurzprogramme",
  auslandsjahr: "auslandsjahr",
  "work-and-travel": "work-and-travel",
  freiwilligenarbeit: "freiwilligenarbeit",
  "sprachreisen-erwachsene": "sprachreisen-erwachsene",
  auslandspraktikum: "auslandspraktikum",
  "studium-oder-ausbildung": "allgemein",
  arbeitswelt: "allgemein",
  auslandsfoerderung: "auslandsfoerderung",
};

export type FaqHome = FaqCategoryId | "usa-classic";

export type ResolvedFaq = PublicFaq & {
  question: string;
  answer: string;
};

const USA_CLASSIC_SEED_NUMBERS = [1, 2, 4, 10, 11, 12, 22, 25, 30, 41, 47, 89];

function blob(question: string, answer: string) {
  return `${question} ${answer}`.toLowerCase();
}

export function inferFaqHome(question: string, answer = ""): FaqHome | null {
  const q = question.toLowerCase();
  const text = blob(question, answer);

  if (/schülersprachreise/.test(text)) return "schuelersprachreisen";
  if (/sprachreise/.test(q) && /england|malta|großbritannien|\beta\b/.test(text) && !/erwachsene|berufstätig/.test(text)) {
    return "schuelersprachreisen";
  }
  if (
    /sprachreisen?/.test(q) ||
    /sprachreisen für erwachsene|für berufstätige geeignet|business-kurs|bildungsurlaub|steuerlich absetzbar/.test(text)
  ) {
    return "sprachreisen-erwachsene";
  }
  if (/intelligentes work|work\s*(?:&|and)\s*travel|working[-\s]?holiday/.test(q)) return "work-and-travel";
  if (/freiwilligenarbeit|freiwilligeneinsatz|freiwilligendienst/.test(q)) return "freiwilligenarbeit";
  if (
    /usa classic|high school[- ]abschluss|high school keine freunde|amerikanischen high school|eltern während des auslandsjahres besuchen|high school diploma/.test(
      q,
    )
  ) {
    return "usa-classic";
  }
  if (/auslandsjahr nach dem abitur|lücke im lebenslauf/.test(q)) return "auslandsjahr";
  return null;
}

export function programFaqHome(slug: string): FaqHome {
  if (slug === "usa-classic") return "usa-classic";
  return categoryBySlug[slug] ?? "allgemein";
}

function overrideText(texts: Record<string, string> | undefined, key: string) {
  const value = texts?.[key];
  return typeof value === "string" && value.trim() ? value : "";
}

function overrideFitsPage(page: FaqHome, original: PublicFaq, overrideQ: string, overrideA: string) {
  if (!overrideQ && !overrideA) return false;
  const inferred = inferFaqHome(overrideQ || original.question, overrideA || original.answer);
  if (inferred) return inferred === page;
  if (page === "usa-classic") {
    const seed = /^seed-(\d+)$/.exec(original.id);
    return Boolean(seed && USA_CLASSIC_SEED_NUMBERS.includes(Number(seed[1])));
  }
  return original.category === page;
}

export function resolveFaqCopy(
  item: PublicFaq,
  texts: Record<string, string> | undefined,
  page: FaqHome,
): ResolvedFaq {
  const overrideQ = overrideText(texts, `faq.item.${item.id}.q`);
  const overrideA = overrideText(texts, `faq.item.${item.id}.a`);
  const useOverride = overrideFitsPage(page, item, overrideQ, overrideA);
  return {
    ...item,
    question: useOverride && overrideQ ? overrideQ : item.question,
    answer: useOverride && overrideA ? overrideA : item.answer,
  };
}

function belongsToPage(item: ResolvedFaq, original: PublicFaq, page: FaqHome) {
  const inferred = inferFaqHome(item.question, item.answer);
  if (inferred && inferred !== page) return false;
  if (page === "usa-classic") {
    if (inferred === "usa-classic") return true;
    const seed = /^seed-(\d+)$/.exec(original.id);
    return Boolean(seed && USA_CLASSIC_SEED_NUMBERS.includes(Number(seed[1])));
  }
  if (inferred === page) return true;
  return original.category === page;
}

export function pickProgramFaqs(
  pool: PublicFaq[],
  texts: Record<string, string> | undefined,
  slug: string,
  limit = FAQ_PER_TOPIC,
): ResolvedFaq[] {
  const page = programFaqHome(slug);
  const seen = new Set<string>();
  const primaryExtras: ResolvedFaq[] = [];
  const primarySeeds: ResolvedFaq[] = [];
  const secondary: ResolvedFaq[] = [];

  const take = (wantPrimary: boolean) => {
    for (const original of pool) {
      const resolved = resolveFaqCopy(original, texts, page);
      if (!belongsToPage(resolved, original, page)) continue;
      const classicSeed =
        page === "usa-classic" &&
        /^seed-(\d+)$/.test(original.id) &&
        USA_CLASSIC_SEED_NUMBERS.includes(Number(original.id.slice(5)));
      const primary = original.category === page || classicSeed;
      if (primary !== wantPrimary) continue;
      const key = resolved.question.trim().toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      if (!primary) secondary.push(resolved);
      else if (original.source === "ergaenzung") primaryExtras.push(resolved);
      else primarySeeds.push(resolved);
    }
  };

  take(true);
  take(false);

  return [...primaryExtras, ...primarySeeds, ...secondary].slice(0, limit);
}

export function programFaqCmsKey(slug: string, id: string, part: "q" | "a") {
  return `program.questions.${slug}.faq.${id}.${part}`;
}
