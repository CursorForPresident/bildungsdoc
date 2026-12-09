"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { insiderQuestions, magazineCards } from "@/lib/insider-desk";

const placeholder =
  "Wonach suchst du? (z. B. Gastfamilie wechseln, Sprachangst, Reisen, Schulanerkennung, Work & Travel…)";

function matches(query: string, parts: string[]) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return parts.join(" ").toLowerCase().includes(needle);
}

export function UsaClassicDesk() {
  const [query, setQuery] = useState("");

  const questions = useMemo(
    () =>
      insiderQuestions.filter((item) =>
        matches(query, [item.question, item.answer, ...item.bullets, ...item.keywords]),
      ),
    [query],
  );

  const cards = useMemo(
    () =>
      magazineCards.filter((item) =>
        matches(query, [item.day, item.title, item.body, item.impulse, ...item.keywords]),
      ),
    [query],
  );

  return (
    <div className="desk mt-6 text-[#111111]">
      <label className="relative mx-auto block max-w-3xl">
        <span className="sr-only">Suche</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#111111]" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          placeholder={placeholder}
          className="min-h-12 w-full min-w-0 rounded-2xl border border-[#E5E5E5] bg-[#F4F4F6] py-3 pl-12 pr-4 text-base text-[#111111] outline-none transition duration-200 ease-out placeholder:text-[#525252] focus:ring-2 focus:ring-[#111111] motion-reduce:transition-none"
        />
      </label>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section aria-label="Fragen">
          {questions.length === 0 ? (
            <p className="text-sm leading-snug">Dazu ist in den Fragen nichts veröffentlicht. Der Termin ordnet es ein.</p>
          ) : (
            <Accordion type="single" collapsible className="rounded-2xl border border-[#E5E5E5] px-3">
              {questions.map((item) => (
                <AccordionItem key={item.id} value={item.id} className="border-[#E5E5E5]">
                  <AccordionTrigger className="py-3 text-left text-base font-medium leading-snug text-[#111111] hover:no-underline">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-3 text-[#111111]">
                    <p className="text-sm leading-snug">{item.answer}</p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-snug">
                      {item.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                    <Link
                      href={`/programme/usa-classic?frage=${item.id}#beratung`}
                      className="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-[#111111] underline decoration-[#111111] underline-offset-4"
                    >
                      Persönlich im Gespräch klären →
                    </Link>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </section>

        <section aria-label="Perspektiven" className="grid gap-3">
          {cards.length === 0 ? (
            <p className="text-sm leading-snug">Dazu ist in den Perspektiven nichts veröffentlicht. Der Termin ordnet es ein.</p>
          ) : (
            cards.map((card) => (
              <article
                key={card.id}
                className="min-w-0 break-words rounded-2xl border border-[#E5E5E5] p-4 transition duration-200 ease-out hover:border-neutral-400 hover:shadow-sm motion-reduce:transition-none"
              >
                <p className="text-xs uppercase tracking-[0.14em] text-[#525252]">{card.day}</p>
                <h2 className="mt-1 font-display text-2xl leading-tight tracking-[-0.03em]">{card.title}</h2>
                <p className="mt-2 text-sm leading-snug">{card.body}</p>
                <p className="mt-3 text-sm leading-snug">
                  <span className="font-medium">Praxis-Impuls. </span>
                  {card.impulse}
                </p>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
