"use client";

import { useEffect, useState } from "react";
import { repositoryMedia, type ApprovedMediaItem } from "@/lib/cms/approved-media";

export function GalleryMediaPicker({
  onPick,
  label = "Bild aus Mediathek oder Bestand wählen",
}: {
  onPick: (item: ApprovedMediaItem) => void;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [uploads, setUploads] = useState<ApprovedMediaItem[]>([]);
  const [status, setStatus] = useState("");
  const catalog = repositoryMedia();

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void fetch("/api/admin/media", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((data: { ok?: boolean; items?: Array<{ url: string; name: string }>; error?: string }) => {
        if (cancelled) return;
        if (!data.ok) {
          setStatus(data.error || "Mediathek konnte nicht geladen werden.");
          return;
        }
        setUploads((data.items ?? []).map((item) => ({ url: item.url, name: item.name, alt: "" })));
        setStatus("");
      })
      .catch(() => {
        if (!cancelled) setStatus("Mediathek konnte nicht geladen werden.");
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const items = [...uploads, ...catalog];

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
        {open ? "Auswahl schließen" : label}
      </button>
      {open ? (
        <div className="grid gap-2 rounded-2xl border border-border p-3">
          <p className="text-xs text-muted-foreground">Nur vorhandene Bestands- und Mediathek-Bilder. Freie Fremd-URLs sind nicht möglich.</p>
          {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
          <div className="grid max-h-72 grid-cols-2 gap-2 overflow-auto sm:grid-cols-3">
            {items.map((item) => (
              <button
                key={`${item.url}-${item.name}`}
                type="button"
                className="overflow-hidden rounded-2xl border border-border text-left"
                onClick={() => {
                  onPick(item);
                  setOpen(false);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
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
