"use client";

import { useMemo, useRef, useState } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { adminHeaders } from "@/lib/cms/client";
import { defaultEvents, eventsToCsv, eventsToIcs, newEventId, type CmsEvent } from "@/lib/cms/events";
import type { CmsOverrides } from "@/lib/cms/overrides";

function monthDays(year: number, month: number) {
  const first = new Date(year, month, 1);
  const start = (first.getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  return { start, count };
}

function iso(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function CalendarAdmin({
  overrides,
  onChange,
}: {
  overrides: CmsOverrides;
  onChange: (next: CmsOverrides) => void;
}) {
  const cms = useCmsOptional();
  const events = overrides.studio.events.length > 0 ? overrides.studio.events : defaultEvents();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [dragId, setDragId] = useState("");
  const dragIdRef = useRef("");
  const [status, setStatus] = useState("");
  const grid = useMemo(() => monthDays(cursor.year, cursor.month), [cursor.month, cursor.year]);

  function commit(nextEvents: CmsEvent[]) {
    const next = { ...overrides, studio: { ...overrides.studio, events: nextEvents } };
    onChange(next);
    cms?.replaceOverrides(next);
  }

  function patch(id: string, partial: Partial<CmsEvent>) {
    commit(events.map((item) => (item.id === id ? { ...item, ...partial } : item)));
  }

  function download(name: string, content: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="mt-8 grid gap-4">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Termine</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Infoabende, Messen und Beratungstage per Drag auf einen anderen Tag legen. Die Dauer ziehst du an der unteren Kante.
        </p>
        {status ? <p className="mt-2 text-sm">{status}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="rounded-full border border-border px-3 py-1 text-sm"
          onClick={() =>
            setCursor((prev) => {
              const date = new Date(prev.year, prev.month - 1, 1);
              return { year: date.getFullYear(), month: date.getMonth() };
            })
          }
        >
          Zurück
        </button>
        <p className="text-sm font-medium">
          {new Date(cursor.year, cursor.month, 1).toLocaleDateString("de-DE", { month: "long", year: "numeric" })}
        </p>
        <button
          type="button"
          className="rounded-full border border-border px-3 py-1 text-sm"
          onClick={() =>
            setCursor((prev) => {
              const date = new Date(prev.year, prev.month + 1, 1);
              return { year: date.getFullYear(), month: date.getMonth() };
            })
          }
        >
          Weiter
        </button>
        <button
          type="button"
          className="rounded-full border border-border px-3 py-1 text-sm"
          onClick={() =>
            commit([
              {
                id: newEventId(),
                title: "Neuer Termin",
                date: iso(cursor.year, cursor.month, 1),
                start: "18:00",
                durationMin: 90,
                place: "Büro Dresden",
                status: "draft",
              },
              ...events,
            ])
          }
        >
          Termin anlegen
        </button>
        <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => download("termine.ics", eventsToIcs(events), "text/calendar")}>
          ICS exportieren
        </button>
        <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => download("termine.csv", eventsToCsv(events), "text/csv")}>
          CSV exportieren
        </button>
        <label className="rounded-full border border-border px-3 py-1 text-sm">
          Import
          <input
            type="file"
            accept=".ics,.csv,text/calendar,text/csv"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              void file.text().then(async (text) => {
                const response = await fetch("/api/admin/events", {
                  method: "POST",
                  credentials: "same-origin",
                  headers: adminHeaders(),
                  body: JSON.stringify({ text, name: file.name }),
                });
                const data = (await response.json().catch(() => ({}))) as { ok?: boolean; events?: CmsEvent[]; error?: string };
                if (!data.ok || !data.events) {
                  setStatus(data.error || "Import fehlgeschlagen.");
                  return;
                }
                commit(data.events);
                setStatus("Termine sind importiert. Speichern nicht vergessen.");
              });
            }}
          />
        </label>
      </div>
      <div className="grid grid-cols-7 gap-1 text-xs">
        {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((day) => (
          <div key={day} className="px-1 py-2 text-muted-foreground">
            {day}
          </div>
        ))}
        {Array.from({ length: grid.start }).map((_, index) => (
          <div key={`pad-${index}`} className="min-h-24 rounded-2xl bg-secondary/40" />
        ))}
        {Array.from({ length: grid.count }).map((_, index) => {
          const day = index + 1;
          const date = iso(cursor.year, cursor.month, day);
          const dayEvents = events.filter((item) => item.date === date);
          return (
            <div
              key={date}
              className="min-h-24 rounded-2xl border border-border p-1"
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                const id = dragIdRef.current || dragId;
                if (!id) return;
                patch(id, { date });
                dragIdRef.current = "";
                setDragId("");
              }}
            >
              <p className="px-1 text-[11px] text-muted-foreground">{day}</p>
              {dayEvents.map((item) => (
                <article
                  key={item.id}
                  draggable
                  onDragStart={() => {
                    dragIdRef.current = item.id;
                    setDragId(item.id);
                  }}
                  onDragEnd={() => {
                    dragIdRef.current = "";
                    setDragId("");
                  }}
                  className={`relative mt-1 rounded-xl px-1.5 py-1 text-[11px] ${item.status === "live" ? "bg-neutral-900 text-white" : "bg-amber-100"}`}
                  style={{ minHeight: Math.max(28, item.durationMin / 4) }}
                >
                  <p className="truncate font-medium">{item.title}</p>
                  <p>
                    {item.start} · {item.durationMin} Min.
                  </p>
                  <button
                    type="button"
                    className="underline"
                    onClick={() => patch(item.id, { status: item.status === "live" ? "draft" : "live" })}
                  >
                    {item.status === "live" ? "Live" : "Draft"}
                  </button>
                  <button
                    type="button"
                    aria-label="Dauer ziehen"
                    className="absolute inset-x-1 bottom-0 h-2 cursor-ns-resize"
                    onPointerDown={(event) => {
                      event.preventDefault();
                      const startY = event.clientY;
                      const startDur = item.durationMin;
                      const move = (next: PointerEvent) => {
                        const delta = Math.round((next.clientY - startY) / 4) * 15;
                        patch(item.id, { durationMin: Math.max(15, startDur + delta) });
                      };
                      const stop = () => {
                        window.removeEventListener("pointermove", move);
                        window.removeEventListener("pointerup", stop);
                      };
                      window.addEventListener("pointermove", move);
                      window.addEventListener("pointerup", stop);
                    }}
                  />
                </article>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
