"use client";

import { BLOCK_TYPE_LABEL, type PageBlock } from "@/lib/cms/page-blocks";

export function BlockToolbar({
  block,
  onMove,
  onDuplicate,
  onCopy,
  onRemove,
  onInsertAfter,
}: {
  block: PageBlock;
  onMove: (direction: number) => void;
  onDuplicate: () => void;
  onCopy: () => void;
  onRemove: () => void;
  onInsertAfter: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-white px-2 py-1 text-xs shadow-sm">
      <span className="px-2 font-medium">{BLOCK_TYPE_LABEL[block.type]}</span>
      <button type="button" className="rounded-full px-2 py-1 hover:bg-secondary" onClick={() => onMove(-1)} disabled={block.locked}>
        Hoch
      </button>
      <button type="button" className="rounded-full px-2 py-1 hover:bg-secondary" onClick={() => onMove(1)} disabled={block.locked}>
        Runter
      </button>
      <button type="button" className="rounded-full px-2 py-1 hover:bg-secondary" onClick={onDuplicate} disabled={block.locked}>
        Duplizieren
      </button>
      <button type="button" className="rounded-full px-2 py-1 hover:bg-secondary" onClick={onCopy}>
        Kopieren
      </button>
      <button type="button" className="rounded-full px-2 py-1 hover:bg-secondary" onClick={onInsertAfter}>
        Danach einfügen
      </button>
      <button type="button" className="rounded-full px-2 py-1 hover:bg-secondary" onClick={onRemove} disabled={block.locked}>
        Löschen
      </button>
    </div>
  );
}
