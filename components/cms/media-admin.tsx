"use client";

import { useEffect, useState } from "react";
import { compressionNote, uploadImageFile } from "@/components/cms/upload-file";
import { useCmsOptional } from "@/components/cms/content-provider";
import { missingAltEntries } from "@/lib/cms/media-replace";

type MediaItem = { url: string; name: string; bytes: number; updatedAt: string };

export function MediaAdmin() {
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<MediaItem[]>([]);
  const cms = useCmsOptional();
  const missing = cms ? missingAltEntries(cms.overrides) : [];

  async function loadLibrary() {
    try {
      const response = await fetch("/api/admin/media", { credentials: "same-origin", cache: "no-store" });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; items?: MediaItem[]; error?: string };
      if (!data.ok) {
        setStatus(data.error || "Mediathek konnte nicht geladen werden.");
        return;
      }
      setItems(data.items ?? []);
    } catch {
      setStatus("Mediathek konnte nicht geladen werden.");
    }
  }

  useEffect(() => {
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
      })
      .catch(() => {
        if (!cancelled) setStatus("Mediathek konnte nicht geladen werden.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mt-8 grid gap-6">
      <div className="rounded-3xl border border-border p-5">
        <h2 className="text-lg font-medium">Bild hochladen</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Die Datei wird vor dem Speichern verkleinert. Hochgeladene Bilder erscheinen unten in der Mediathek und können auf Seiten und in Blöcken gewählt werden.
        </p>
        <label className="mt-4 inline-flex min-h-11 cursor-pointer items-center rounded-full border border-border px-4 text-sm">
          Datei wählen
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              setBusy(true);
              setStatus("Bild wird verkleinert …");
              void uploadImageFile(file)
                .then((uploaded) => {
                  setPreview(uploaded.url);
                  setStatus(`${compressionNote(uploaded)} Adresse: ${uploaded.url}`);
                  return loadLibrary();
                })
                .catch((error: Error) => setStatus(error.message))
                .finally(() => setBusy(false));
            }}
          />
        </label>
        {preview ? (
          <img src={preview} alt="Vorschau des hochgeladenen Bildes" className="mt-4 max-h-64 rounded-3xl object-cover" />
        ) : null}
        {status ? (
          <p className="mt-3 text-sm leading-relaxed" role="status">
            {status}
          </p>
        ) : null}
      </div>
      <div>
        <h3 className="text-lg font-medium">Mediathek</h3>
        <p className="mt-2 text-sm">
          Alt-Text-Prüfung: {missing.length === 0 ? "vollständig" : `${missing.length} Bilder ohne Beschreibung`}
          {missing.length > 0 ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs">Prüfung offen</span> : null}
        </p>
        {items.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Noch keine hochgeladenen Bilder.</p> : null}
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.url} className="overflow-hidden rounded-3xl border border-border">
              <img src={item.url} alt="" className="h-36 w-full object-cover" />
              <div className="grid gap-2 p-3 text-sm">
                <p className="truncate">{item.name}</p>
                <p className="text-xs text-muted-foreground">{Math.max(1, Math.round(item.bytes / 1024))} KB</p>
                <button
                  type="button"
                  className="rounded-full border border-border px-3 py-2"
                  onClick={() => {
                    void navigator.clipboard.writeText(item.url).then(
                      () => setStatus(`Adresse kopiert: ${item.url}`),
                      () => setStatus(item.url),
                    );
                  }}
                >
                  Adresse kopieren
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
