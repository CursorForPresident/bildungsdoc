"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import AnimatedList from "@/components/animated-list/AnimatedList";
import { seriesThemes, seriesVideos, type SeriesThemeId, type SeriesVideo } from "@/lib/series-videos";

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-3 text-sm transition duration-200 ease-out ${
    active ? "border-[#111111] bg-[#111111] text-white" : "border-[#E5E5E5] bg-white text-[#111111]"
  }`;

export function VideosBoard() {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<SeriesThemeId | "alle">("alle");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (seriesVideos.some((item) => item.id === id)) setOpenId(id);
  }, []);

  const videos = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return seriesVideos.filter((item) => {
      if (theme !== "alle" && !item.themes.includes(theme)) return false;
      if (!needle) return true;
      const labels = seriesThemes.filter((entry) => item.themes.includes(entry.id)).map((entry) => entry.label);
      return `${item.title} ${item.keywords.join(" ")} ${labels.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [query, theme]);

  const open = videos.find((item) => item.id === openId) ?? null;

  return (
    <div className="text-[#111111]">
      <label className="relative mx-auto block max-w-3xl">
        <span className="sr-only">Videosuche</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          placeholder="Video suchen, zum Beispiel High School, Gastfamilie, Work & Travel …"
          className="min-h-12 w-full min-w-0 rounded-2xl border border-[#E5E5E5] bg-[#F4F4F6] py-3 pl-12 pr-4 text-base text-[#111111] shadow-sm outline-none transition duration-200 ease-out focus:ring-2 focus:ring-[#111111]"
        />
      </label>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button type="button" className={chip(theme === "alle")} onClick={() => setTheme("alle")}>Alle Themen</button>
        {seriesThemes.map((item) => (
          <button key={item.id} type="button" className={chip(theme === item.id)} onClick={() => setTheme(item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      {open ? (
        <article id={open.id} className="mx-auto mt-6 max-w-3xl scroll-mt-28 overflow-hidden rounded-3xl border border-[#E5E5E5] bg-white shadow-sm">
          <div className="aspect-video w-full bg-[#F4F4F6]">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${open.id}`}
              title={open.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <h2 className="p-4 text-lg font-medium leading-snug">{open.title}</h2>
        </article>
      ) : null}

      {videos.length === 0 ? (
        <p className="mt-6 text-sm leading-snug">Zu diesem Thema liegt kein Video vom Kanal vor.</p>
      ) : (
        <div className="mt-6 min-w-0">
          <AnimatedList
            key={`${theme}-${query}`}
            items={videos}
            theme="light"
            width="100%"
            maxHeight={560}
            radius={18}
            frame
            accentColor="#111111"
            initialSelectedIndex={-1}
            selectOnHover={false}
            onItemSelect={(item) => {
              const video = item as SeriesVideo;
              setOpenId(video.id);
              window.history.replaceState(null, "", `#${video.id}`);
            }}
            renderItem={(item: SeriesVideo) => (
              <span className="block min-w-0 whitespace-normal py-1 text-left text-sm font-medium leading-snug text-[#111111]">
                {item.title}
              </span>
            )}
          />
        </div>
      )}
    </div>
  );
}
