"use client";

import Link from "next/link";
import { Focus, LogOut, Pencil, RotateCcw, Save } from "lucide-react";
import { useState } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";

export function AdminBar() {
  const cms = useCmsOptional();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (!cms?.ready || !cms.isAdmin) return null;

  return (
    <>
      <div className="fixed right-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-[95] flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={() => {
            const next = !cms.focusMode;
            cms.setFocusMode(next);
            if (next && !cms.editMode) cms.setEditMode(true);
          }}
          data-tutorial="focus"
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm shadow-lg ${
            cms.focusMode
              ? "border-sky-400 bg-sky-500 text-white shadow-[0_0_0_4px_rgba(56,189,248,0.25)]"
              : "border-border bg-white text-foreground"
          }`}
        >
          <Focus className="h-3.5 w-3.5" />
          Fokusmodus
        </button>
      </div>

      <div className="h-28" aria-hidden />
      <div className="fixed bottom-3 left-3 right-3 z-[90] mx-auto max-w-4xl rounded-2xl border border-border bg-white p-2 shadow-sm md:left-1/2 md:right-auto md:-translate-x-1/2">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <button
            type="button"
            data-tutorial="pencils"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 ${
              cms.editMode ? "border-primary bg-primary text-white" : "border-border"
            }`}
            onClick={() => cms.setEditMode(!cms.editMode)}
          >
            <Pencil className="h-3.5 w-3.5" />
            {cms.editMode ? "Stifte an" : "Stifte aus"}
          </button>
          <button
            type="button"
            data-tutorial="save"
            disabled={busy || !cms.dirty}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary bg-primary px-3 py-2 text-white disabled:opacity-50"
            onClick={async () => {
              setBusy(true);
              const result = await cms.save();
              setMessage(result.ok ? "Gespeichert." : result.error || "Speichern fehlgeschlagen.");
              setBusy(false);
            }}
          >
            <Save className="h-3.5 w-3.5" />
            Speichern
          </button>
          <button
            type="button"
            disabled={!cms.dirty}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2 disabled:opacity-50"
            onClick={() => {
              cms.undo();
              setMessage("Ungespeicherte Änderungen verworfen.");
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Zurücknehmen
          </button>
          <Link href="/admin" className="rounded-full border border-border px-3 py-2">
            Übersicht
          </Link>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-2"
            onClick={() => void cms.logout()}
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
          <span className="px-2 text-muted-foreground" role="status">
            {cms.dirty ? "Ungespeicherte Änderungen" : message || "Alles gespeichert"}
          </span>
        </div>
      </div>
    </>
  );
}
