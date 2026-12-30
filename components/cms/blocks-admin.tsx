"use client";

import { useMemo, useState } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { MediaPicker } from "@/components/cms/media-picker";
import { uploadImageFile } from "@/components/cms/upload-file";
import { EDITABLE_PAGES } from "@/lib/cms/editable-pages";
import { hrefFromPageId } from "@/lib/cms/edit-path";
import { emptyPageBlock, newBlockId, PAGE_BLOCK_TYPES, type PageBlock, type PageBlockType } from "@/lib/cms/page-blocks";
import type { CmsOverrides } from "@/lib/cms/overrides";

const TYPE_LABEL: Record<PageBlockType, string> = {
  text: "Textblock",
  headingText: "Überschrift + Text",
  quote: "Zitat / Hinweis",
  imageText: "Bild + Text",
  faqLink: "FAQ- / Link-Zeile",
  list: "Liste",
  cover: "Cover",
  separator: "Trenner",
  spacer: "Abstand",
  group: "Gruppe",
  gallery: "Galerie",
  table: "Tabelle",
  embed: "Einbettung",
};

export function BlocksAdmin({
  overrides,
  onChange,
}: {
  overrides: CmsOverrides;
  onChange: (next: CmsOverrides) => void;
}) {
  const cms = useCmsOptional();
  const [pageId, setPageId] = useState("home");
  const [busyId, setBusyId] = useState("");
  const blocks = overrides.pages[pageId] ?? [];
  const pageIds = useMemo(() => {
    const custom = overrides.sitePages.map((page) => [page.slug, page.title] as [string, string]);
    const known = new Set([...EDITABLE_PAGES, ...custom].map(([id]) => id));
    const extra = Object.keys(overrides.pages)
      .filter((id) => !known.has(id))
      .map((id) => [id, id] as [string, string]);
    return [...EDITABLE_PAGES, ...custom, ...extra];
  }, [overrides.pages, overrides.sitePages]);

  function setBlocks(next: PageBlock[]) {
    const pages = { ...overrides.pages };
    if (next.length === 0) delete pages[pageId];
    else pages[pageId] = next;
    onChange({ ...overrides, pages });
    cms?.setPageBlocks(pageId, next);
  }

  function patch(id: string, partial: Partial<PageBlock>) {
    setBlocks(blocks.map((item) => (item.id === id ? { ...item, ...partial } : item)));
  }

  function move(index: number, direction: number) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setBlocks(next);
  }

  return (
    <section className="mt-8 grid gap-6">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Seitenblöcke</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Neue Abschnitte erscheinen unten auf der gewählten Seite. Speichern schreibt den Stand dauerhaft.
        </p>
      </div>
      <label className="grid max-w-xl gap-2 text-sm">
        Seite
        <select value={pageId} onChange={(event) => setPageId(event.target.value)} className="min-h-11 rounded-2xl border border-border bg-secondary px-3">
          {pageIds.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="inline-flex min-h-11 w-fit items-center rounded-full border border-border px-4 text-sm"
        onClick={() => cms?.startWebsiteEdit(hrefFromPageId(pageId))}
      >
        Diese Seite auf der Website bearbeiten
      </button>
      {blocks.length === 0 ? <p className="text-sm text-muted-foreground">Noch kein Extra-Abschnitt auf dieser Seite.</p> : null}
      <div className="grid gap-4">
        {blocks.map((block, index) => (
          <article key={block.id} className="grid gap-3 rounded-3xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>{TYPE_LABEL[block.type]}</span>
              <span className="flex flex-wrap gap-2">
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => move(index, -1)} disabled={index === 0}>
                  Hoch
                </button>
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => move(index, 1)} disabled={index === blocks.length - 1}>
                  Runter
                </button>
                <button
                  type="button"
                  className="rounded-full border border-border px-3 py-1"
                  onClick={() => {
                    const copy = { ...block, id: newBlockId() };
                    const next = [...blocks];
                    next.splice(index + 1, 0, copy);
                    setBlocks(next);
                  }}
                >
                  Duplizieren
                </button>
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => patch(block.id, { hidden: !block.hidden })}>
                  {block.hidden ? "Einblenden" : "Ausblenden"}
                </button>
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => { if ((block.heading || block.text || block.question) && !window.confirm("Diesen Abschnitt löschen?")) return; setBlocks(blocks.filter((item) => item.id !== block.id)); cms?.setToast("Abschnitt gelöscht."); }}>
                  Löschen
                </button>
              </span>
            </div>
            {block.type === "headingText" || block.type === "imageText" || block.type === "list" ? (
              <input value={block.heading} onChange={(event) => patch(block.id, { heading: event.target.value })} className="min-h-11 rounded-2xl border border-border px-3 text-sm" placeholder="Überschrift" />
            ) : null}
            {block.type === "text" || block.type === "headingText" || block.type === "quote" || block.type === "imageText" || block.type === "list" ? (
              <textarea value={block.text} onChange={(event) => patch(block.id, { text: event.target.value })} rows={4} className="rounded-2xl border border-border px-3 py-2 text-sm" placeholder="Text" />
            ) : null}
            {block.type === "imageText" ? (
              <>
                <input value={block.imageAlt} onChange={(event) => patch(block.id, { imageAlt: event.target.value })} className="min-h-11 rounded-2xl border border-border px-3 text-sm" placeholder="Bildbeschreibung" />
                <label className="grid gap-2 text-sm">
                  Bild
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="text-sm"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      setBusyId(block.id);
                      void uploadImageFile(file)
                        .then((uploaded) => patch(block.id, { image: uploaded.url }))
                        .finally(() => setBusyId(""));
                    }}
                  />
                </label>
                <MediaPicker onPick={(url) => patch(block.id, { image: url })} />
                {busyId === block.id ? <p className="text-sm text-muted-foreground">Bild wird übernommen …</p> : null}
                {block.image ? <img src={block.image} alt={block.imageAlt} className="max-h-40 w-full max-w-sm rounded-2xl object-cover object-top" /> : null}
              </>
            ) : null}
            {block.type === "faqLink" ? (
              <>
                <input value={block.question} onChange={(event) => patch(block.id, { question: event.target.value })} className="min-h-11 rounded-2xl border border-border px-3 text-sm" placeholder="Frage" />
                <textarea value={block.answer} onChange={(event) => patch(block.id, { answer: event.target.value })} rows={3} className="rounded-2xl border border-border px-3 py-2 text-sm" placeholder="Antwort" />
                <input value={block.label} onChange={(event) => patch(block.id, { label: event.target.value })} className="min-h-11 rounded-2xl border border-border px-3 text-sm" placeholder="Linktext" />
                <input value={block.href} onChange={(event) => patch(block.id, { href: event.target.value })} className="min-h-11 rounded-2xl border border-border px-3 text-sm" placeholder="/kontakt oder https://…" />
              </>
            ) : null}
          </article>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {PAGE_BLOCK_TYPES.map((type) => (
          <button key={type} type="button" className="rounded-full border border-border px-4 py-2 text-sm" onClick={() => setBlocks([...blocks, emptyPageBlock(type, newBlockId())])}>
            + {TYPE_LABEL[type]}
          </button>
        ))}
      </div>
    </section>
  );
}
