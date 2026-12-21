"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { categoryLabel, faqCategories, type FaqCategoryId, type PublicFaq } from "@/lib/faq-categories";

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-3 text-sm transition duration-200 ease-out ${
    active ? "border-primary bg-primary text-white" : "border-border bg-white text-foreground"
  }`;

export function FaqBoard({ faqs }: { faqs: PublicFaq[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FaqCategoryId | "alle">("alle");
  const searching = query.trim().length > 0;

  const questions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return faqs.filter((item) => {
      if (!searching && category !== "alle" && item.category !== category) return false;
      if (!needle) return true;
      return `${item.question} ${item.answer} ${categoryLabel(item.category)}`.toLowerCase().includes(needle);
    });
  }, [category, faqs, query, searching]);

  return (
    <div className="mt-8 text-foreground">
      <label className="relative block max-w-3xl">
        <span className="sr-only">Fragen durchsuchen</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          placeholder="Frage suchen, zum Beispiel Gastfamilie, Visum, Heimweh …"
          className="min-h-12 w-full min-w-0 rounded-2xl border border-border bg-secondary py-3 pl-12 pr-4 text-base text-foreground shadow-sm outline-none transition duration-200 ease-out focus:ring-2 focus:ring-foreground"
        />
      </label>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-1 md:flex-wrap">
        <button type="button" className={chip(!searching && category === "alle")} onClick={() => { setCategory("alle"); setQuery(""); }}>
          Alle
        </button>
        {faqCategories.map((item) => (
          <button key={item.id} type="button" className={chip(!searching && category === item.id)} onClick={() => { setCategory(item.id); setQuery(""); }}>
            <EditableText cmsKey={`faq.category.${item.id}`} value={item.label} label="FAQ Kategorie" as="span" />
          </button>
        ))}
      </div>
      {questions.length === 0 ? (
        <p className="mt-6 text-sm leading-snug">
          {searching ? "Dazu finden wir hier nichts. Im Gespräch sortieren wir es." : "Noch keine Fragen hinterlegt."}
        </p>
      ) : (
        <div className="mt-4 divide-y divide-border border-y border-border">
          {questions.map((item) => (
            <Fold
              key={item.id}
              title={<EditableText cmsKey={`faq.item.${item.id}.q`} value={item.question} label="FAQ Frage" as="span" className="whitespace-normal" />}
            >
              <EditableText cmsKey={`faq.item.${item.id}.a`} value={item.answer} label="FAQ Antwort" as="p" multiline className="max-w-3xl text-sm leading-relaxed" />
              {item.praxis ? (
                <p className="mt-3 max-w-3xl text-sm leading-relaxed">
                  <span className="font-medium">Praxis. </span>
                  <EditableText cmsKey={`faq.item.${item.id}.praxis`} value={item.praxis} label="FAQ Praxis" as="span" />
                </p>
              ) : null}
            </Fold>
          ))}
        </div>
      )}
    </div>
  );
}
