"use client";

import { useEffect, useState } from "react";

type MediaItem = { url: string; name: string };

export function MediaPicker({
  onPick,
  label = "Aus Mediathek wählen",
}: {
  onPick: (url: string) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void fetch("/api/admin/media", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((data: { ok?: boolean; items?: MediaItem[]; error?: string }) => {
        if (cancelled) return;
        if (!data.ok) {
          setStatus(data.error || "Mediathek konnte nicht geladen werden.");
          return;
        }
        setItems(data.items ?? []);
        setStatus(data.items?.length ? "" : "Noch keine hochgeladenen Bilder.");
      })
      .catch(() => {
        if (!cancelled) setStatus("Mediathek konnte nicht geladen werden.");
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <div className="grid gap-2">
      <button
        type="button"
        className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-4 text-sm"
        onClick={() => {
          setOpen((value) => !value);
          if (!open) setStatus("Mediathek wird geladen …");
        }}
      >
        {open ? "Mediathek schließen" : label}
      </button>
      {open ? (
        <div className="grid gap-2 rounded-2xl border border-border p-3">
          {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {items.map((item) => (
              <button
                key={item.url}
                type="button"
                className="overflow-hidden rounded-2xl border border-border text-left"
                onClick={() => {
                  onPick(item.url);
                  setOpen(false);
                }}
              >
                <img src={item.url} alt="" className="h-24 w-full object-cover" />
                <span className="block truncate px-2 py-1 text-xs">{item.name}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
