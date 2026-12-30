"use client";

import { BLOCK_TYPE_LABEL, type PageBlock } from "@/lib/cms/page-blocks";

export function BlockOutline({
  blocks,
  selectedId,
  onSelect,
  onMove,
}: {
  blocks: PageBlock[];
  selectedId: string;
  onSelect: (id: string) => void;
  onMove: (id: string, direction: number) => void;
}) {
  if (blocks.length === 0) {
    return <p className="text-sm text-muted-foreground">Noch keine Blöcke auf dieser Seite.</p>;
  }
  return <OutlineList blocks={blocks} selectedId={selectedId} onSelect={onSelect} onMove={onMove} depth={0} />;
}

function OutlineList({
  blocks,
  selectedId,
  onSelect,
  onMove,
  depth,
}: {
  blocks: PageBlock[];
  selectedId: string;
  onSelect: (id: string) => void;
  onMove: (id: string, direction: number) => void;
  depth: number;
}) {
  return (
    <ol className={`grid gap-1 ${depth > 0 ? "ml-3 border-l border-border pl-2" : ""}`}>
      {blocks.map((block, index) => (
        <li key={block.id}>
          <div
            className={`flex items-center gap-1 rounded-2xl border px-2 py-1.5 text-sm ${
              selectedId === block.id ? "border-primary bg-secondary" : "border-transparent hover:bg-secondary"
            }`}
          >
            <button type="button" className="min-w-0 flex-1 truncate text-left" onClick={() => onSelect(block.id)}>
              <span className="text-muted-foreground">{index + 1}.</span> {BLOCK_TYPE_LABEL[block.type]}
              {block.heading || block.question ? ` · ${block.heading || block.question}` : ""}
              {block.patternId ? " · Muster" : ""}
              {block.hidden ? " · ausgeblendet" : ""}
              {block.locked ? " · gesperrt" : ""}
            </button>
            <button type="button" className="rounded-full px-2 py-1 text-xs" onClick={() => onMove(block.id, -1)} disabled={index === 0} aria-label="Nach oben">
              ↑
            </button>
            <button
              type="button"
              className="rounded-full px-2 py-1 text-xs"
              onClick={() => onMove(block.id, 1)}
              disabled={index === blocks.length - 1}
              aria-label="Nach unten"
            >
              ↓
            </button>
          </div>
          {(block.innerBlocks ?? []).length > 0 ? (
            <OutlineList blocks={block.innerBlocks} selectedId={selectedId} onSelect={onSelect} onMove={onMove} depth={depth + 1} />
          ) : null}
        </li>
      ))}
    </ol>
  );
}
