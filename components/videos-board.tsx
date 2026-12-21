"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { EditableText } from "@/components/cms/editable-text";
import AnimatedList from "@/components/animated-list/AnimatedList";
import { seriesThemes, seriesVideos, type SeriesThemeId, type SeriesVideo } from "@/lib/series-videos";

const chip = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-3 text-sm transition duration-200 ease-out ${
    active ? "border-primary bg-primary text-white" : "border-border bg-white text-foreground"
  }`;

export function VideosBoard() {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<SeriesThemeId | "alle">("alle");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.location.hash.replace("#", "");
    if (!seriesVideos.some((item) => item.id === id)) return;
    const frame = window.requestAnimationFrame(() => setOpenId(id));
    return () => window.cancelAnimationFrame(frame);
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
    <div className="text-foreground">
      <label className="relative mx-auto block max-w-3xl">
        <span className="sr-only">Videosuche</span>
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2" aria-hidden />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          type="search"
          placeholder="Video suchen, zum Beispiel High School, Gastfamilie, Work & Travel …"
          className="min-h-12 w-full min-w-0 rounded-2xl border border-border bg-secondary py-3 pl-12 pr-4 text-base text-foreground shadow-sm outline-none transition duration-200 ease-out focus:ring-2 focus:ring-foreground"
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
        <article id={open.id} className="mx-auto mt-6 max-w-3xl scroll-mt-28 overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
          <div className="aspect-video w-full bg-secondary">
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
              <EditableText
                cmsKey={`video.${item.id}.title`}
                value={item.title}
                label="Videotitel"
                as="span"
                className="block min-w-0 whitespace-normal py-1 text-left text-sm font-medium leading-snug text-foreground"
              />
            )}
          />
        </div>
      )}
    </div>
  );
}
