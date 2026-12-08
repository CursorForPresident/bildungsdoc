"use client";

import { useMemo, useState } from "react";
import { FlowButton } from "@/components/ui/flow-button";
import {
  usaClassicAudiences,
  usaClassicFacts,
  usaClassicFeaturedIds,
  usaClassicTopics,
  type UsaAudience,
  type UsaTopic,
} from "@/lib/usa-classic";

export function UsaClassicQa() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<UsaTopic | "alle">("alle");
  const [audience, setAudience] = useState<UsaAudience | "alle">("alle");
  const [showAll, setShowAll] = useState(false);

  const filtering = query.trim().length > 0 || topic !== "alle" || audience !== "alle";

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return usaClassicFacts.filter((fact) => {
      if (topic !== "alle" && fact.topic !== topic) return false;
      if (audience === "schueler" && fact.audience === "eltern") return false;
      if (audience === "eltern" && fact.audience === "schueler") return false;
      if (!needle) return true;
      return `${fact.question} ${fact.answer} ${fact.tip}`.toLowerCase().includes(needle);
    });
  }, [audience, query, topic]);

  const visible =
    filtering || showAll
      ? matches
      : usaClassicFeaturedIds.flatMap((id) => {
          const fact = matches.find((item) => item.id === id);
          return fact ? [fact] : [];
        });

  return (
    <div>
      <label className="grid gap-2 text-sm">
        Frage suchen
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-h-11 rounded-2xl bg-secondary px-4"
          type="search"
          placeholder="Region, Kosten, Gastfamilie …"
        />
      </label>
      <div className="mt-4 flex flex-wrap gap-2" aria-label="Thema filtern">
        {usaClassicTopics.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${topic === item.id ? "btn-solid" : "btn-ghost border border-border"}`}
            aria-pressed={topic === item.id}
            onClick={() => setTopic(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Für wen filtern">
        {usaClassicAudiences.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`btn ${audience === item.id ? "btn-solid" : "btn-ghost border border-border"}`}
            aria-pressed={audience === item.id}
            onClick={() => setAudience(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-4">
        {visible.map((fact) => (
          <article key={fact.id} className="rounded-3xl bg-secondary p-5">
            <h3 className="text-lg font-medium leading-snug">{fact.question}</h3>
            <p className="mt-3 text-sm leading-relaxed text-foreground/80">{fact.answer}</p>
            <p className="mt-3 text-sm leading-relaxed">
              <span className="font-medium">Tipp. </span>
              {fact.tip}
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              <FlowButton href="#beratung" text="Im Gespräch klären" className="w-full sm:w-auto" />
              <a
                href={fact.sourceUrl}
                className="nav-link inline-flex min-h-11 items-center text-sm text-muted-foreground"
                rel="noopener noreferrer"
              >
                {fact.sourceLabel}
              </a>
            </div>
          </article>
        ))}
        {visible.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted-foreground">
            Dazu steht in den geprüften Folgen und auf der Schüleraustausch-Seite nichts. Im Gespräch können wir es einordnen.
          </p>
        ) : null}
      </div>
      {!filtering && !showAll ? (
        <button type="button" className="btn btn-ghost mt-6 border border-border" onClick={() => setShowAll(true)}>
          Alle anzeigen
        </button>
      ) : null}
    </div>
  );
}
