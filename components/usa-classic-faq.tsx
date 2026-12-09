"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Fold } from "@/components/fold";
import { faqs } from "@/lib/faqs100";

const classicNumbers = [1, 2, 4, 10, 11, 12, 14, 15, 21, 22, 25, 26, 30, 41, 44, 47, 65, 89, 90];

export function UsaClassicFaq() {
  const [query, setQuery] = useState("");
  const pool = useMemo(() => faqs.filter((item) => classicNumbers.includes(item.n)), []);
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return pool;
    return pool.filter((item) => `${item.question} ${item.answer} ${item.praxis}`.toLowerCase().includes(needle));
  }, [pool, query]);

  return (
    <section className="mt-14" aria-labelledby="classic-fragen">
      <h2 id="classic-fragen" className="text-balance font-display text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl">
        Fragen zu USA Classic
      </h2>
      <label className="relative mt-5 block">
        <span className="sr-only">USA-Classic-Fragen durchsuchen</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#111111]" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          placeholder="Frage suchen, zum Beispiel Gastfamilie, Schule, Heimweh …"
          className="min-h-12 w-full min-w-0 rounded-2xl border border-[#E5E5E5] bg-[#F4F4F6] py-3 pl-12 pr-4 text-base text-[#111111] shadow-sm outline-none transition duration-200 ease-out placeholder:text-[#525252] focus:ring-2 focus:ring-[#111111]"
        />
      </label>
      {visible.length === 0 ? (
        <p className="mt-4 text-sm leading-snug">Dazu liegt hier keine USA-Classic-Frage. Die ganze Liste steht in den 100 Fragen.</p>
      ) : (
        <div className="mt-4 divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
          {visible.map((item) => (
            <Fold key={item.n} title={<span className="whitespace-normal">{item.question}</span>}>
              <div className="max-w-3xl space-y-3 text-sm leading-relaxed">
                <p>{item.answer}</p>
                <p>
                  <span className="font-medium">Praxis. </span>
                  {item.praxis}
                </p>
                <Link href={`/programme/usa-classic?frage=${item.n}#beratung`} className="inline-flex min-h-11 items-center underline">
                  Persönlich im Gespräch klären →
                </Link>
              </div>
            </Fold>
          ))}
        </div>
      )}
      <Link href="/faq" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium underline">
        Alle 100 Fragen & Antworten durchsuchen →
      </Link>
    </section>
  );
}
