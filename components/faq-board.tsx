"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Fold } from "@/components/fold";
import { faqBlocks, faqs, type FaqBlockId } from "@/lib/faqs100";

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-3 text-sm transition duration-200 ease-out ${
    active ? "border-[#111111] bg-[#111111] text-white" : "border-[#E5E5E5] bg-white text-[#111111]"
  }`;

export function FaqBoard() {
  const [query, setQuery] = useState("");
  const [block, setBlock] = useState<FaqBlockId | "alle">("alle");
  const searching = query.trim().length > 0;

  const questions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return faqs.filter((item) => {
      if (!searching && block !== "alle" && item.block !== block) return false;
      if (!needle) return true;
      const label = faqBlocks.find((entry) => entry.id === item.block)?.label ?? "";
      return `${item.question} ${item.answer} ${item.praxis} ${label}`.toLowerCase().includes(needle);
    });
  }, [block, query, searching]);

  return (
    <div className="mt-8 text-[#111111]">
      <label className="relative block max-w-3xl">
        <span className="sr-only">Fragen durchsuchen</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          placeholder="Frage suchen, zum Beispiel Gastfamilie, Visum, Heimweh …"
          className="min-h-12 w-full min-w-0 rounded-2xl border border-[#E5E5E5] bg-[#F4F4F6] py-3 pl-12 pr-4 text-base text-[#111111] shadow-sm outline-none transition duration-200 ease-out focus:ring-2 focus:ring-[#111111]"
        />
      </label>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={chip(!searching && block === "alle")} onClick={() => { setBlock("alle"); setQuery(""); }}>
          Alle
        </button>
        {faqBlocks.map((item) => (
          <button key={item.id} type="button" className={chip(!searching && block === item.id)} onClick={() => { setBlock(item.id); setQuery(""); }}>
            {item.label}
          </button>
        ))}
      </div>
      {questions.length === 0 ? (
        <p className="mt-6 text-sm leading-snug">Dazu finden wir hier nichts. Im Gespräch sortieren wir es.</p>
      ) : (
        <div className="mt-4 divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
          {questions.map((item) => (
            <Fold key={item.n} title={<span className="whitespace-normal">{item.n}. {item.question}</span>}>
              <div className="max-w-3xl space-y-3 text-sm leading-relaxed">
                <p>{item.answer}</p>
                <p><span className="font-medium">Praxis. </span>{item.praxis}</p>
              </div>
            </Fold>
          ))}
        </div>
      )}
    </div>
  );
}
