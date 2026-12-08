"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  adviceCards,
  knowledge,
  programOptions,
  quickTags,
  topicOptions,
  type AudienceId,
  type ProgramId,
  type TopicId,
} from "@/lib/knowledge-and-programs";

const pill = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-3 text-sm ${
    active ? "border-[#111111] bg-[#111111] text-white" : "border-[#D4D4D4] bg-white text-[#111111]"
  }`;

export function UsaClassicDesk({ initialAudience = "alle" }: { initialAudience?: AudienceId }) {
  const [audience, setAudience] = useState<AudienceId>(initialAudience);
  const [topic, setTopic] = useState<TopicId | "alle">("alle");
  const [program, setProgram] = useState<ProgramId | "alle">("alle");
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);

  function applyTag(id: string) {
    const next = tag === id ? null : id;
    setTag(next);
    const found = quickTags.find((item) => item.id === id);
    if (!next || !found) {
      setTopic("alle");
      setProgram("alle");
      setKeyword("");
      return;
    }
    setTopic(found.topic ?? "alle");
    setProgram(found.program ?? "alle");
    setKeyword(found.keyword ?? "");
    if (found.topic === "sicherheit-eltern") setAudience("eltern");
  }

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return knowledge.filter((fact) => {
      if (audience === "schueler" && fact.audience === "eltern") return false;
      if (audience === "eltern" && fact.audience === "schueler") return false;
      if (topic !== "alle" && fact.topic !== topic) return false;
      if (program !== "alle" && fact.program !== program) return false;
      if (keyword && !`${fact.question} ${fact.keywords.join(" ")}`.toLowerCase().includes(keyword)) return false;
      if (!needle) return true;
      const hay = `${fact.question} ${fact.answer} ${fact.bullets.join(" ")} ${fact.keywords.join(" ")}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [audience, keyword, program, query, topic]);

  const visible = query || topic !== "alle" || program !== "alle" || keyword ? matches : matches.filter((fact) => fact.required);

  return (
    <div className="text-[#111111]">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Für wen">
        {(
          [
            ["schueler", "Für Schüler"],
            ["eltern", "Für Eltern"],
            ["alle", "Alle Programme"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={audience === id} className={pill(audience === id)} onClick={() => setAudience(id)}>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-4">
          <label className="grid gap-1 text-sm">
            <span className="sr-only">Frage suchen</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              type="search"
              placeholder="Suche in Frage, Antwort, Stichwort"
              className="min-h-11 rounded-xl border border-[#D4D4D4] bg-white px-3 text-[#111111]"
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Schnellauswahl">
            {quickTags.map((item) => (
              <button key={item.id} type="button" className={pill(tag === item.id)} aria-pressed={tag === item.id} onClick={() => applyTag(item.id)}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Thema">
            {topicOptions.map((item) => (
              <button key={item.id} type="button" className={pill(topic === item.id)} aria-pressed={topic === item.id} onClick={() => { setTopic(item.id); setTag(null); setKeyword(""); }}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2" aria-label="Programm">
            {programOptions.map((item) => (
              <button key={item.id} type="button" className={pill(program === item.id)} aria-pressed={program === item.id} onClick={() => { setProgram(item.id); setTag(null); }}>
                {item.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-[#525252]">
            {visible.length} {visible.length === 1 ? "Frage" : "Fragen"}
            {query || topic !== "alle" || program !== "alle" || keyword ? "" : " zuerst. Filter oder Suche zeigen den Rest."}
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {visible.map((fact) => (
              <article key={fact.id} className="min-w-0 break-words rounded-xl border border-[#E5E5E5] p-3">
                <h3 className="text-base font-medium leading-snug">{fact.question}</h3>
                <p className="mt-2 text-sm leading-snug">{fact.answer}</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-snug">
                  {fact.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
                <Link
                  href={`/programme/usa-classic?programm=${fact.program}#beratung`}
                  className="mt-2 inline-flex min-h-11 items-center text-sm font-medium underline"
                >
                  Im Gespräch klären
                </Link>
              </article>
            ))}
          </div>
          {visible.length === 0 ? (
            <p className="mt-3 text-sm leading-snug">Dazu ist nichts veröffentlicht. Der Termin ordnet es ein, ohne einen Ablauf zu erfinden.</p>
          ) : null}
      </div>
    </div>
  );
}

export function ProgramGrid() {
  return (
    <div id="programme-wahl" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {adviceCards.map((card) => (
        <article
          key={card.id}
          className={`flex min-w-0 flex-col rounded-xl border p-3 ${card.recommended ? "border-[#111111]" : "border-[#E5E5E5]"}`}
        >
          <p className="text-xs uppercase tracking-[0.14em] text-[#525252]">{card.kicker}</p>
          <h3 className="mt-1 text-lg font-medium leading-snug">{card.title}</h3>
          <p className="mt-2 text-sm leading-snug">{card.text}</p>
          <div className="mt-auto flex flex-wrap gap-x-4 pt-2">
            <Link href={`/programme/usa-classic?programm=${card.id}#beratung`} className="inline-flex min-h-11 items-center text-sm font-medium underline">
              Termin zu diesem Thema
            </Link>
            {card.moreHref ? (
              <Link href={card.moreHref} className="inline-flex min-h-11 items-center text-sm text-[#525252]">
                Programmseite
              </Link>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
