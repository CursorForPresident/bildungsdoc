"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import AnimatedList from "@/components/animated-list/AnimatedList";
import { faqBlocks, faqs, type FaqBlockId, type FaqItem } from "@/lib/faqs100";
import { seriesThemes, seriesVideos, type SeriesThemeId, type SeriesVideo } from "@/lib/series-videos";

const placeholder = "Wonach suchst du? Zum Beispiel Gastfamilie, Visum, Heimweh, Schule, Work & Travel …";

function hit(query: string, parts: string[]) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return parts.join(" ").toLowerCase().includes(needle);
}

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-3 text-sm transition duration-200 ease-out ${
    active ? "border-[#111111] bg-[#111111] text-white" : "border-[#E5E5E5] bg-white text-[#111111] hover:border-neutral-400"
  }`;

export function UsaClassicDesk() {
  const [query, setQuery] = useState("");
  const [block, setBlock] = useState<FaqBlockId>("sicherheit");
  const [theme, setTheme] = useState<SeriesThemeId | "alle">("alle");
  const searching = query.trim().length > 0;

  const questions = useMemo(
    () =>
      faqs.filter((item) => {
        if (!searching && item.block !== block) return false;
        return hit(query, [item.question, item.answer, item.praxis, faqBlocks.find((entry) => entry.id === item.block)?.label ?? ""]);
      }),
    [block, query, searching],
  );

  const videos = useMemo(
    () =>
      seriesVideos.filter((item) => {
        if (theme !== "alle" && !item.themes.includes(theme)) return false;
        const labels = item.themes.flatMap((id) => {
          const found = seriesThemes.find((entry) => entry.id === id);
          return found ? [found.day, found.label] : [];
        });
        return hit(query, [item.title, ...item.keywords, ...labels]);
      }),
    [query, theme],
  );

  return (
    <div className="mt-6 text-[#111111]">
      <label className="relative mx-auto block max-w-3xl">
        <span className="sr-only">Suche in Fragen und Videos</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#111111]" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          placeholder={placeholder}
          className="min-h-12 w-full min-w-0 rounded-2xl border border-[#E5E5E5] bg-[#F4F4F6] py-3 pl-12 pr-4 text-base text-[#111111] shadow-sm outline-none transition duration-200 ease-out placeholder:text-[#525252] focus:ring-2 focus:ring-[#111111]"
        />
      </label>
      <p className="mx-auto mt-2 max-w-3xl text-center text-sm text-[#525252]">
        {searching ? "Die Suche läuft über alle 100 Fragen und die Videos." : "Ohne Suche zeigt die Themenwahl einen Block. Nichts ist vorab aufgeklappt."}
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <section aria-label="Fragen">
          <h2 className="text-lg font-medium">100 Fragen</h2>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Themenwahl">
            {faqBlocks.map((item) => (
              <button key={item.id} type="button" className={chip(!searching && block === item.id)} onClick={() => { setBlock(item.id); setQuery(""); }}>
                {item.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-[#525252]">{questions.length} {questions.length === 1 ? "Frage" : "Fragen"}</p>
          {questions.length === 0 ? (
            <p className="mt-3 text-sm leading-snug">Dazu ist nichts veröffentlicht. Der Termin ordnet es ein.</p>
          ) : (
            <div className="mt-3 min-w-0">
              <AnimatedList
                key={`faq-${block}-${query}`}
                items={questions.map((item) => ({ ...item, id: String(item.n), title: item.question }))}
                theme="light"
                width="100%"
                maxHeight={560}
                radius={18}
                frame
                accentColor="#111111"
                initialSelectedIndex={-1}
                selectOnHover={false}
                renderItem={(item: FaqItem, _index: number, selected: boolean) => (
                  <span className="block min-w-0 py-1 text-left">
                    <span className="block text-sm font-medium leading-snug text-[#111111]">{item.n}. {item.question}</span>
                    {selected ? (
                      <span className="mt-2 block text-sm leading-snug text-[#111111]">
                        <span className="block">{item.answer}</span>
                        <span className="mt-2 block"><span className="font-medium">Praxis. </span>{item.praxis}</span>
                        <Link href={`/programme/usa-classic?frage=${item.n}#beratung`} className="mt-2 inline-flex min-h-11 items-center underline">
                          Persönlich im Gespräch klären →
                        </Link>
                      </span>
                    ) : null}
                  </span>
                )}
              />
            </div>
          )}
        </section>

        <section aria-label="Videoserie">
          <h2 className="text-lg font-medium">Themen der Videoserie</h2>
          <p className="mt-2 text-sm leading-snug text-[#525252]">
            Montag bis Freitag benennen hier Video-Themen, keine Beratungstage.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className={chip(theme === "alle")} onClick={() => setTheme("alle")}>Alle Videos</button>
            {seriesThemes.map((item) => (
              <button key={item.id} type="button" className={chip(theme === item.id)} onClick={() => setTheme(item.id)}>
                {item.day} · {item.label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-[#525252]">{videos.length} {videos.length === 1 ? "Video" : "Videos"}</p>
          {videos.length === 0 ? (
            <p className="mt-3 text-sm leading-snug">Zu diesem Video-Thema trägt keines der vorhandenen Videos diesen Titel.</p>
          ) : (
            <div className="mt-3 min-w-0">
              <AnimatedList
                key={`video-${theme}-${query}`}
                items={videos.map((item) => ({ ...item, title: item.title }))}
                theme="light"
                width="100%"
                maxHeight={420}
                radius={18}
                frame
                accentColor="#111111"
                initialSelectedIndex={-1}
                selectOnHover={false}
                renderItem={(item: SeriesVideo) => {
                  const labels = seriesThemes.filter((entry) => item.themes.includes(entry.id));
                  return (
                    <span className="block min-w-0 py-1 text-left">
                      <span className="block text-sm font-medium leading-snug">{item.title}</span>
                      <span className="mt-1 block text-xs text-[#525252]">
                        Video-Thema: {labels.map((entry) => `${entry.day} · ${entry.label}`).join(", ")}
                      </span>
                      <Link href={`/videos#${item.id}`} className="mt-1 inline-flex min-h-11 items-center text-sm underline">
                        Video ansehen →
                      </Link>
                    </span>
                  );
                }}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
