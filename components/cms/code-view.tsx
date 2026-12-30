"use client";

import { useState } from "react";
import { sanitizeBlockList, type PageBlock } from "@/lib/cms/page-blocks";

export function CodeView({
  blocks,
  onApply,
  onClose,
}: {
  blocks: PageBlock[];
  onApply: (blocks: PageBlock[]) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(() => JSON.stringify(blocks, null, 2));
  const [error, setError] = useState("");

  return (
    <div className="rounded-3xl border border-border bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">Code-Ansicht</p>
        <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={onClose}>
          Visuell
        </button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">JSON der Blöcke dieser Seite. Ungültige Einträge werden beim Übernehmen verworfen.</p>
      <textarea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        rows={18}
        spellCheck={false}
        className="mt-3 w-full rounded-2xl border border-border px-3 py-2 font-mono text-xs"
      />
      {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
      <button
        type="button"
        className="mt-3 rounded-full border border-primary bg-primary px-4 py-2 text-sm text-white"
        onClick={() => {
          try {
            const parsed = JSON.parse(value) as unknown;
            const next = sanitizeBlockList(parsed);
            onApply(next);
            setError("");
          } catch {
            setError("Das JSON ist ungültig.");
          }
        }}
      >
        Übernehmen
      </button>
    </div>
  );
}
