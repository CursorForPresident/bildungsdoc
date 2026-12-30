"use client";

import { useMemo, useState } from "react";
import { BLOCK_TYPE_LABEL, PAGE_BLOCK_TYPES, type PageBlockType } from "@/lib/cms/page-blocks";
import type { SyncedPattern } from "@/lib/cms/studio";

const GROUPS: Array<{ title: string; types: PageBlockType[] }> = [
  { title: "Text", types: ["text", "headingText", "list", "quote"] },
  { title: "Medien", types: ["imageText", "cover", "gallery", "embed"] },
  { title: "Layout", types: ["group", "separator", "spacer", "faqLink", "table"] },
];

export function BlockInserter({
  patterns,
  onInsert,
  onInsertPattern,
}: {
  patterns: SyncedPattern[];
  onInsert: (type: PageBlockType) => void;
  onInsertPattern: (pattern: SyncedPattern, synced?: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PAGE_BLOCK_TYPES;
    return PAGE_BLOCK_TYPES.filter((type) => `${type} ${BLOCK_TYPE_LABEL[type]}`.toLowerCase().includes(q));
  }, [query]);

  return (
    <div className="grid gap-4">
      <label className="grid gap-1 text-sm">
        Block suchen
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Absatz, Bild, Cover …"
          className="min-h-11 rounded-2xl border border-border px-3 text-sm"
        />
      </label>
      {GROUPS.map((group) => {
        const types = group.types.filter((type) => filtered.includes(type));
        if (types.length === 0) return null;
        return (
          <div key={group.title}>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{group.title}</p>
            <div className="grid grid-cols-2 gap-2">
              {types.map((type) => (
                <button
                  key={type}
                  type="button"
                  className="rounded-2xl border border-border bg-white px-3 py-3 text-left text-sm hover:bg-secondary"
                  onClick={() => onInsert(type)}
                >
                  {BLOCK_TYPE_LABEL[type]}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {patterns.length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Muster</p>
          <div className="grid gap-2">
            {patterns.map((pattern) => (
              <div key={pattern.id} className="grid gap-1 rounded-2xl border border-border p-2">
                <p className="px-1 text-sm">{pattern.name}</p>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    className="rounded-full border border-border px-3 py-1 text-xs hover:bg-secondary"
                    onClick={() => onInsertPattern(pattern, false)}
                  >
                    Als Kopie
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-border px-3 py-1 text-xs hover:bg-secondary"
                    onClick={() => onInsertPattern(pattern, true)}
                  >
                    Synchronisiert
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
