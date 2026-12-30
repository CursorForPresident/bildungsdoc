"use client";

import { GalleryMediaPicker } from "@/components/cms/gallery-media-picker";
import { MediaPicker } from "@/components/cms/media-picker";
import {
  BLOCK_ALIGNS,
  BLOCK_FONT_SIZES,
  BLOCK_PAD_TOKENS,
  BLOCK_TYPE_LABEL,
  BUTTON_RADII,
  BUTTON_STYLES,
  PAGE_BLOCK_TYPES,
  type BlockAlign,
  type BlockBackground,
  type BlockColumns,
  type BlockLayout,
  type ButtonStyle,
  type PageBlock,
  type PageBlockType,
} from "@/lib/cms/page-blocks";
import { SIZE_OPTIONS } from "@/lib/cms/styles";

const LAYOUT_LABEL: Record<BlockLayout, string> = {
  stack: "1-spaltig",
  split: "2-spaltig",
  imageLeft: "Text + Bild links",
  imageRight: "Text + Bild rechts",
  card: "Karte",
};

export function BlockInspector({
  block,
  onPatch,
  onTransform,
}: {
  block: PageBlock | null;
  onPatch: (partial: Partial<PageBlock>) => void;
  onTransform: (type: PageBlockType) => void;
}) {
  if (!block) {
    return <p className="text-sm text-muted-foreground">Wähle einen Block, um Einstellungen zu ändern.</p>;
  }
  return (
    <div className="grid gap-3 text-sm">
      <p className="font-medium">{BLOCK_TYPE_LABEL[block.type]}</p>
      <label className="grid gap-1">
        Blocktyp
        <select
          value={block.type}
          disabled={block.locked}
          onChange={(event) => onTransform(event.target.value as PageBlockType)}
          className="min-h-11 rounded-2xl border border-border px-3"
        >
          {PAGE_BLOCK_TYPES.map((type) => (
            <option key={type} value={type}>
              {BLOCK_TYPE_LABEL[type]}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        Ausrichtung
        <select
          value={block.align}
          disabled={block.locked}
          onChange={(event) => onPatch({ align: event.target.value as BlockAlign })}
          className="min-h-11 rounded-2xl border border-border px-3"
        >
          {BLOCK_ALIGNS.map((align) => (
            <option key={align} value={align}>
              {align === "left" ? "Links" : align === "center" ? "Zentriert" : align === "right" ? "Rechts" : align === "full" ? "Volle Breite" : "Weit"}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        Schriftgröße
        <select
          value={block.fontSize}
          disabled={block.locked}
          onChange={(event) => onPatch({ fontSize: event.target.value })}
          className="min-h-11 rounded-2xl border border-border px-3"
        >
          {SIZE_OPTIONS.filter((item) => (BLOCK_FONT_SIZES as readonly string[]).includes(item.value)).map((item) => (
            <option key={item.label} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        Abstand oben/unten
        <select
          value={block.paddingY}
          disabled={block.locked}
          onChange={(event) => onPatch({ paddingY: event.target.value })}
          className="min-h-11 rounded-2xl border border-border px-3"
        >
          {BLOCK_PAD_TOKENS.map((token) => (
            <option key={token || "standard"} value={token}>
              {token || "Standard"}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1">
        Hintergrund
        <select
          value={block.background}
          disabled={block.locked}
          onChange={(event) => onPatch({ background: event.target.value as BlockBackground })}
          className="min-h-11 rounded-2xl border border-border px-3"
        >
          <option value="white">Weiß</option>
          <option value="muted">Grau</option>
          <option value="dark">Dunkel</option>
        </select>
      </label>
      <label className="grid gap-1">
        Spalten
        <select
          value={block.columns}
          disabled={block.locked}
          onChange={(event) => onPatch({ columns: Number(event.target.value) as BlockColumns })}
          className="min-h-11 rounded-2xl border border-border px-3"
        >
          <option value={1}>1</option>
          <option value={2}>2</option>
          <option value={3}>3</option>
        </select>
      </label>
      {block.type === "text" || block.type === "headingText" || block.type === "imageText" ? (
        <label className="grid gap-1">
          Layout
          <select
            value={block.layout}
            disabled={block.locked}
            onChange={(event) => onPatch({ layout: event.target.value as BlockLayout })}
            className="min-h-11 rounded-2xl border border-border px-3"
          >
            {(Object.keys(LAYOUT_LABEL) as BlockLayout[]).map((layout) => (
              <option key={layout} value={layout}>
                {LAYOUT_LABEL[layout]}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {block.type === "imageText" || block.type === "cover" || block.imageOn ? (
        <div className="grid gap-2">
          <MediaPicker onPick={(url) => onPatch({ image: url, imageOn: true })} />
          <label className="grid gap-1">
            Alt-Text
            <input
              value={block.imageAlt}
              disabled={block.locked}
              onChange={(event) => onPatch({ imageAlt: event.target.value })}
              className="min-h-11 rounded-2xl border border-border px-3"
            />
          </label>
        </div>
      ) : null}
      {block.type === "gallery" ? (
        <div className="grid gap-2">
          <GalleryMediaPicker
            onPick={(item) => {
              const gallery = block.gallery ?? [];
              if (gallery.some((entry) => entry.url === item.url) || gallery.length >= 12) return;
              onPatch({ gallery: [...gallery, { url: item.url, alt: item.alt }] });
            }}
          />
          {(block.gallery ?? []).map((item, index) => (
            <div key={item.url} className="grid gap-1 rounded-2xl border border-border p-2">
              <p className="truncate text-xs text-muted-foreground">{item.url}</p>
              <input
                value={item.alt}
                disabled={block.locked}
                onChange={(event) =>
                  onPatch({
                    gallery: (block.gallery ?? []).map((entry, entryIndex) => (entryIndex === index ? { ...entry, alt: event.target.value } : entry)),
                  })
                }
                className="min-h-11 rounded-2xl border border-border px-3"
                placeholder="Alt-Text"
              />
              <button
                type="button"
                className="w-fit rounded-full border border-border px-3 py-1 text-xs"
                disabled={block.locked}
                onClick={() => onPatch({ gallery: (block.gallery ?? []).filter((_, entryIndex) => entryIndex !== index) })}
              >
                Entfernen
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {block.type === "table" ? (
        <div className="grid gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded-full border border-border px-3 py-1 text-xs"
              disabled={block.locked}
              onClick={() => {
                const rows = block.tableRows ?? [];
                const cols = rows[0]?.length || 2;
                onPatch({ tableRows: [...rows, Array.from({ length: cols }, () => "")] });
              }}
            >
              Zeile
            </button>
            <button
              type="button"
              className="rounded-full border border-border px-3 py-1 text-xs"
              disabled={block.locked}
              onClick={() => onPatch({ tableRows: (block.tableRows ?? []).map((row) => [...row, ""]) })}
            >
              Spalte
            </button>
          </div>
          {(block.tableRows ?? []).map((row, rowIndex) => (
            <div key={`inspect-row-${rowIndex}`} className="grid gap-1">
              {row.map((cell, cellIndex) => (
                <input
                  key={`inspect-cell-${rowIndex}-${cellIndex}`}
                  value={cell}
                  disabled={block.locked}
                  onChange={(event) =>
                    onPatch({
                      tableRows: (block.tableRows ?? []).map((current, currentRow) =>
                        currentRow === rowIndex ? current.map((value, currentCell) => (currentCell === cellIndex ? event.target.value : value)) : current,
                      ),
                    })
                  }
                  className="min-h-10 rounded-2xl border border-border px-3"
                />
              ))}
            </div>
          ))}
        </div>
      ) : null}
      {block.type === "embed" ? (
        <label className="grid gap-1">
          Einbettungsadresse
          <input
            value={block.href}
            disabled={block.locked}
            onChange={(event) => onPatch({ href: event.target.value })}
            placeholder="https://www.youtube.com/watch?v=…"
            className="min-h-11 rounded-2xl border border-border px-3"
          />
        </label>
      ) : null}
      {block.patternId ? (
        <button type="button" className="w-fit rounded-full border border-border px-3 py-1 text-xs" onClick={() => onPatch({ patternId: "" })}>
          Muster lösen
        </button>
      ) : null}
      {block.type === "faqLink" ? (
        <>
          <label className="grid gap-1">
            Linkziel
            <input
              value={block.href}
              disabled={block.locked}
              onChange={(event) => onPatch({ href: event.target.value })}
              className="min-h-11 rounded-2xl border border-border px-3"
            />
          </label>
          <label className="grid gap-1">
            Button-Stil
            <select
              value={block.buttonStyle}
              disabled={block.locked}
              onChange={(event) => onPatch({ buttonStyle: event.target.value as ButtonStyle })}
              className="min-h-11 rounded-2xl border border-border px-3"
            >
              {BUTTON_STYLES.map((style) => (
                <option key={style} value={style}>
                  {style === "solid" ? "Gefüllt" : style === "outline" ? "Umriss" : "Textlink"}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1">
            Eckenradius
            <select
              value={block.buttonRadius}
              disabled={block.locked}
              onChange={(event) => onPatch({ buttonRadius: event.target.value })}
              className="min-h-11 rounded-2xl border border-border px-3"
            >
              {BUTTON_RADII.map((radius) => (
                <option key={radius} value={radius}>
                  {radius}
                </option>
              ))}
            </select>
          </label>
        </>
      ) : null}
      <label className="grid gap-1">
        HTML-Anker
        <input
          value={block.htmlId}
          disabled={block.locked}
          onChange={(event) => onPatch({ htmlId: event.target.value })}
          className="min-h-11 rounded-2xl border border-border px-3"
        />
      </label>
      <label className="grid gap-1">
        CSS-Klasse
        <input
          value={block.cssClass}
          disabled={block.locked}
          onChange={(event) => onPatch({ cssClass: event.target.value })}
          className="min-h-11 rounded-2xl border border-border px-3"
        />
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={block.hidden} onChange={(event) => onPatch({ hidden: event.target.checked })} />
        Ausblenden
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={block.locked} onChange={(event) => onPatch({ locked: event.target.checked })} />
        Sperren
      </label>
    </div>
  );
}
