"use client";

import { useMemo, useState } from "react";
import { BLOCK_TYPE_LABEL, PAGE_BLOCK_TYPES, type PageBlockType } from "@/lib/cms/page-blocks";
import type { SyncedPattern } from "@/lib/cms/studio";

export type CommandAction = {
  id: string;
  label: string;
  hint?: string;
  run: () => void;
};

export function CommandPalette({
  open,
  patterns,
  extra,
  onClose,
  onInsert,
  onInsertPattern,
}: {
  open: boolean;
  patterns: SyncedPattern[];
  extra: CommandAction[];
  onClose: () => void;
  onInsert: (type: PageBlockType) => void;
  onInsertPattern: (pattern: SyncedPattern, synced: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  if (!open && query) setQuery("");
  const items = useMemo(() => {
    const blockItems: CommandAction[] = PAGE_BLOCK_TYPES.map((type) => ({
      id: `block-${type}`,
      label: `Block: ${BLOCK_TYPE_LABEL[type]}`,
      hint: `/${BLOCK_TYPE_LABEL[type]}`,
      run: () => onInsert(type),
    }));
    const patternItems: CommandAction[] = patterns.flatMap((pattern) => [
      {
        id: `pattern-copy-${pattern.id}`,
        label: `Muster als Kopie: ${pattern.name}`,
        run: () => onInsertPattern(pattern, false),
      },
      {
        id: `pattern-sync-${pattern.id}`,
        label: `Muster synchronisiert: ${pattern.name}`,
        run: () => onInsertPattern(pattern, true),
      },
    ]);
    const all = [...extra, ...blockItems, ...patternItems];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 24);
    return all.filter((item) => `${item.label} ${item.hint ?? ""}`.toLowerCase().includes(q)).slice(0, 24);
  }, [extra, onInsert, onInsertPattern, patterns, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[140] flex items-start justify-center bg-black/30 p-4 pt-24" role="dialog" aria-label="Befehlspalette">
      <div className="w-full max-w-lg rounded-3xl border border-border bg-white p-4 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium">Befehlspalette</p>
          <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={onClose}>
            Schließen
          </button>
        </div>
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Block, Muster oder Aktion suchen"
          className="mt-3 min-h-11 w-full rounded-2xl border border-border px-3 text-sm"
        />
        <ul className="mt-3 grid max-h-80 gap-1 overflow-auto">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm hover:bg-secondary"
                onClick={() => {
                  item.run();
                  onClose();
                }}
              >
                <span>{item.label}</span>
                {item.hint ? <span className="text-xs text-muted-foreground">{item.hint}</span> : null}
              </button>
            </li>
          ))}
        </ul>
        {items.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Keine Treffer.</p> : null}
      </div>
    </div>
  );
}
