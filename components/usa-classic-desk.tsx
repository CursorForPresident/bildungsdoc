"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  knowledge,
  programOptions,
  programProfiles,
  quickTags,
  topicOptions,
  type AudienceId,
  type ProfileId,
  type ProgramId,
  type TopicId,
} from "@/lib/knowledge-and-programs";
import { brand } from "@/lib/site-content";

const motionBtn =
  "group inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

const motionArrow =
  "size-4 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0";

function PillTrack({
  label,
  items,
  active,
  onSelect,
  pressed,
}: {
  label: string;
  items: { id: string; label: string; highlighted?: boolean }[];
  active: string | null;
  onSelect: (id: string) => void;
  pressed?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  const [ready, setReady] = useState(false);

  const measure = useCallback(() => {
    const rootEl = root.current;
    const current = rootEl?.querySelector<HTMLElement>("[data-active='true']");
    if (!rootEl || !current) {
      setBox(null);
      return;
    }
    const rootBox = rootEl.getBoundingClientRect();
    const currentBox = current.getBoundingClientRect();
    const next = {
      left: currentBox.left - rootBox.left,
      top: currentBox.top - rootBox.top,
      width: currentBox.width,
      height: currentBox.height,
    };
    setBox((prev) =>
      prev && prev.left === next.left && prev.top === next.top && prev.width === next.width && prev.height === next.height
        ? prev
        : next,
    );
  }, []);

  const signature = items.map((item) => `${item.id}:${item.label}`).join("|");

  useLayoutEffect(() => {
    measure();
    setReady(true);
  }, [measure, active, signature]);

  useLayoutEffect(() => {
    const rootEl = root.current;
    if (!rootEl) return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(rootEl);
    return () => observer.disconnect();
  }, [measure]);

  return (
    <div
      ref={root}
      className="desk-track relative flex flex-wrap gap-2"
      role={pressed ? "group" : "tablist"}
      aria-label={label}
      data-ready={ready ? "true" : "false"}
    >
      {box ? (
        <span
          aria-hidden
          className={`desk-pill pointer-events-none absolute rounded-full bg-[#111111] ${ready ? "" : "transition-none"}`}
          style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
        />
      ) : null}
      {items.map((item) => {
        const on = item.id === active;
        return (
          <button
            key={item.id}
            type="button"
            role={pressed ? undefined : "tab"}
            data-active={on ? "true" : "false"}
            aria-selected={pressed ? undefined : on}
            aria-pressed={pressed ? on : undefined}
            className={`relative z-10 inline-flex min-h-11 items-center rounded-full border bg-transparent px-3 text-sm transition-colors duration-200 ease-out motion-reduce:transition-none ${
              on ? "border-[#111111] text-white" : item.highlighted ? "border-[#111111] text-[#111111]" : "border-[#D4D4D4] text-[#111111] hover:border-neutral-400"
            }`}
            onClick={() => onSelect(item.id)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function UsaClassicDesk({ initialProgram = "usa-classic" }: { initialProgram?: ProfileId }) {
  const [audience, setAudience] = useState<AudienceId>("alle");
  const [topic, setTopic] = useState<TopicId | "alle">("alle");
  const [program, setProgram] = useState<ProgramId | "alle">("alle");
  const [keyword, setKeyword] = useState("");
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<ProfileId>(initialProgram);
  const resultsRef = useRef<HTMLDivElement>(null);

  const profile = programProfiles.find((item) => item.id === profileId) ?? programProfiles[0];

  function rememberProfile(id: ProgramId | "alle") {
    if (id !== "alle" && id !== "allgemein") setProfileId(id);
  }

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
    if (found.program) rememberProfile(found.program);
    if (found.topic === "sicherheit-eltern") setAudience("eltern");
  }

  function filterToProfile(id: ProfileId) {
    setProfileId(id);
    setProgram(id);
    setTopic("alle");
    setTag(null);
    setKeyword("");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultsRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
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

  const narrowed = Boolean(query || topic !== "alle" || program !== "alle" || keyword);
  const visible = narrowed ? matches : matches.filter((fact) => fact.required);
  const listKey = `${audience}|${topic}|${program}|${keyword}|${query.trim().toLowerCase()}`;

  return (
    <div className="desk text-[#111111]">
      <PillTrack
        label="Für wen"
        active={audience}
        onSelect={(id) => setAudience(id as AudienceId)}
        items={[
          { id: "schueler", label: "Für Schüler" },
          { id: "eltern", label: "Für Eltern" },
          { id: "alle", label: "Alle Programme" },
        ]}
      />

      <div className="mt-4 rounded-xl border border-[#E5E5E5] p-3 transition duration-200 ease-out hover:border-neutral-400 hover:shadow-sm motion-reduce:transition-none">
        <p className="text-xs uppercase tracking-[0.14em] text-[#525252]">Kurzprofil</p>
        <div className="mt-2">
          <PillTrack
            label="Programmprofil"
            active={profile.id}
            onSelect={(id) => setProfileId(id as ProfileId)}
            items={programProfiles.map((item) => ({
              id: item.id,
              label: item.title,
              highlighted: item.highlighted,
            }))}
          />
        </div>
        <div className="mt-3" role="tabpanel">
          <p className="text-xs uppercase tracking-[0.14em] text-[#525252]">{profile.badge}</p>
          <h3 className="mt-1 text-lg font-medium leading-snug">{profile.title}</h3>
          <dl className="mt-2 grid gap-2 text-sm leading-snug sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="text-xs uppercase tracking-[0.14em] text-[#525252]">Was</dt>
              <dd className="mt-1">{profile.what}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs uppercase tracking-[0.14em] text-[#525252]">Wo</dt>
              <dd className="mt-1">{profile.where}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs uppercase tracking-[0.14em] text-[#525252]">Wie</dt>
              <dd className="mt-1">
                <ul className="list-disc space-y-1 pl-4">
                  {profile.how.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={`${motionBtn} border-[#111111] bg-white text-[#111111]`} onClick={() => filterToProfile(profile.id)}>
              Passende Fragen filtern
              <ArrowRight className={motionArrow} aria-hidden />
            </button>
            <Link href={`/programme/usa-classic?programm=${profile.id}#beratung`} className={`${motionBtn} border-[#111111] bg-[#111111] text-white`}>
              {brand.ctaShort}
              <ArrowRight className={motionArrow} aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      <div ref={resultsRef} id="fragen" className="mt-4 scroll-mt-28">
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
        <div className="mt-3">
          <PillTrack
            label="Schnellauswahl"
            pressed
            active={tag}
            onSelect={applyTag}
            items={quickTags.map((item) => ({ id: item.id, label: item.label }))}
          />
        </div>
        <div className="mt-3">
          <PillTrack
            label="Thema"
            pressed
            active={topic}
            onSelect={(id) => {
              setTopic(id as TopicId | "alle");
              setTag(null);
              setKeyword("");
            }}
            items={topicOptions}
          />
        </div>
        <div className="mt-2">
          <PillTrack
            label="Programm"
            pressed
            active={program}
            onSelect={(id) => {
              const next = id as ProgramId | "alle";
              setProgram(next);
              setTag(null);
              rememberProfile(next);
            }}
            items={programOptions.map((item) => ({
              ...item,
              highlighted: item.id === "usa-classic" || item.id === "auslandsjahr",
            }))}
          />
        </div>
        <p className="mt-3 text-sm text-[#525252]">
          {visible.length} {visible.length === 1 ? "Frage" : "Fragen"}
          {narrowed ? "" : " zuerst. Filter oder Suche zeigen den Rest."}
        </p>
        {visible.length === 0 ? (
          <p className="mt-3 text-sm leading-snug">Dazu ist nichts veröffentlicht. Der Termin ordnet es ein, ohne einen Ablauf zu erfinden.</p>
        ) : (
          <Accordion key={listKey} type="multiple" className="desk-rise mt-3 grid gap-3 sm:grid-cols-2">
            {visible.map((fact) => (
              <AccordionItem
                key={fact.id}
                value={fact.id}
                className="min-w-0 break-words rounded-xl border border-[#E5E5E5] px-3 transition duration-200 ease-out last:border-b hover:border-neutral-400 hover:shadow-sm motion-reduce:transition-none"
              >
                <AccordionTrigger className="py-3 text-left text-base font-medium leading-snug text-[#111111] hover:no-underline">
                  {fact.question}
                </AccordionTrigger>
                <AccordionContent className="pb-3 text-[#111111]">
                  <p className="text-sm leading-snug">{fact.answer}</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-snug">
                    {fact.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                  <Link
                    href={`/programme/usa-classic?programm=${fact.program}#beratung`}
                    className={`${motionBtn} mt-2 border-[#D4D4D4] bg-white text-[#111111]`}
                  >
                    Im Gespräch klären
                    <ArrowRight className={motionArrow} aria-hidden />
                  </Link>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </div>
    </div>
  );
}
