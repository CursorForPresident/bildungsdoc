"use client";

import { useEffect, useMemo, useState } from "react";
import { BlockInserter } from "@/components/cms/block-inserter";
import { BlockInspector } from "@/components/cms/block-inspector";
import { BlockOutline } from "@/components/cms/block-outline";
import { BlockToolbar } from "@/components/cms/block-toolbar";
import { BlockView } from "@/components/cms/block-view";
import { CodeView } from "@/components/cms/code-view";
import { CommandPalette } from "@/components/cms/command-palette";
import { DocumentSidebar } from "@/components/cms/document-sidebar";
import { GalleryMediaPicker } from "@/components/cms/gallery-media-picker";
import { SiteEditorSlice } from "@/components/cms/site-editor-slice";
import { useCmsOptional } from "@/components/cms/content-provider";
import { MediaPicker } from "@/components/cms/media-picker";
import { TextFieldCreate } from "@/components/cms/text-field-create";
import { uploadImageFile } from "@/components/cms/upload-file";
import {
  BLOCK_TYPE_LABEL,
  blockHasContent,
  cloneBlocks,
  collectBlockEmbedValues,
  emptyPageBlock,
  findBlock,
  findParentId,
  insertBlocksInTree,
  isContainerType,
  MAX_BLOCK_DEPTH,
  moveBlockInTree,
  newBlockId,
  PAGE_BLOCK_TYPES,
  removeBlockFromTree,
  resolveSyncedBlocks,
  sanitizeBlockList,
  syncedInsertBlocks,
  transformBlock,
  updateBlockInTree,
  walkBlocks,
  type PageBlock,
  type PageBlockType,
} from "@/lib/cms/page-blocks";
import { newStudioId, trashExpiry, type SyncedPattern } from "@/lib/cms/studio";
import { collectUnapprovedEmbeds } from "@/lib/cms/gdpr";
import { readingTimeMinutes, tocFromHeadings } from "@/lib/cms/reading";

const CLIP_KEY = "bd_cms_block_clip";

function liveBlock(
  block: PageBlock,
  pageId: string,
  text: ((key: string, fallback: string) => string) | undefined,
): PageBlock {
  const prefix = `pages.${pageId}.${block.id}`;
  return {
    ...block,
    heading: text?.(`${prefix}.heading`, block.heading) ?? block.heading,
    text: text?.(`${prefix}.text`, block.text) ?? block.text,
    question: text?.(`${prefix}.question`, block.question) ?? block.question,
    answer: text?.(`${prefix}.answer`, block.answer) ?? block.answer,
    label: text?.(`${prefix}.label`, block.label) ?? block.label,
    href: text?.(`${prefix}.href`, block.href) ?? block.href,
    imageAlt: text?.(`${prefix}.imageAlt`, block.imageAlt) ?? block.imageAlt,
    innerBlocks: (block.innerBlocks ?? []).map((child) => liveBlock(child, pageId, text)),
  };
}

export function PageBlocksEditor({ pageId }: { pageId: string }) {
  const cms = useCmsOptional();
  const stored = cms?.pageBlocks(pageId) ?? [];
  const blocks = resolveSyncedBlocks(stored, cms?.studio.patterns ?? []);
  const [busyId, setBusyId] = useState("");
  const [textCreateOpen, setTextCreateOpen] = useState(false);
  const [slashOpen, setSlashOpen] = useState(false);
  const [dragId, setDragId] = useState("");
  const [commentFor, setCommentFor] = useState("");
  const [commentText, setCommentText] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [leftTab, setLeftTab] = useState<"liste" | "einfuegen">("liste");
  const [rightTab, setRightTab] = useState<"block" | "dokument" | "website">("block");
  const [insertAt, setInsertAt] = useState<number | null>(null);
  const [insertParent, setInsertParent] = useState("");
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [codeOpen, setCodeOpen] = useState(false);

  const selected = findBlock(blocks, selectedId);
  const headings: string[] = [];
  const reading: string[] = [];
  walkBlocks(blocks, (block) => {
    if (block.heading || block.question) headings.push(block.heading || block.question);
    reading.push(`${block.heading} ${block.text} ${block.answer}`);
  });
  const toc = tocFromHeadings(headings);
  const minutes = readingTimeMinutes(reading.join(" "));
  const embeds = collectUnapprovedEmbeds(collectBlockEmbedValues(blocks), cms?.studio.approvedEmbeds ?? []);
  const comments = (cms?.studio.comments ?? []).filter((pin) => pin.pageId === pageId && !pin.resolved);
  const distractionFree = Boolean(cms?.focusMode);

  useEffect(() => {
    document.documentElement.dataset.cmsEditor = "true";
    return () => {
      delete document.documentElement.dataset.cmsEditor;
    };
  }, []);

  const suggestions = useMemo(() => {
    const pages = [
      { href: "/", label: "Startseite" },
      { href: "/kontakt", label: "Kontakt" },
      { href: "/beratung", label: "Beratung" },
      ...(cms?.sitePages ?? []).map((page) => ({ href: `/${page.slug}`, label: page.title })),
    ];
    return pages;
  }, [cms?.sitePages]);

  function persist(next: PageBlock[]) {
    cms?.setPageBlocks(pageId, next);
  }

  function syncPattern(block: PageBlock) {
    if (!cms || !block.patternId) return;
    cms.setStudio((studio) => ({
      ...studio,
      patterns: studio.patterns.map((pattern) => {
        if (pattern.id !== block.patternId) return pattern;
        if (block.type === "group") return { ...pattern, blocks: block.innerBlocks.map((item) => ({ ...item, patternId: "" })) };
        return { ...pattern, blocks: [{ ...block, id: pattern.blocks[0]?.id || block.id, patternId: "" }] };
      }),
    }));
  }

  function patch(id: string, partial: Partial<PageBlock>) {
    const current = findBlock(stored, id) ?? findBlock(blocks, id);
    if (current?.locked && partial.locked !== false) return;
    const next = updateBlockInTree(stored, id, partial);
    persist(next);
    const updated = findBlock(next, id);
    if (updated?.patternId) syncPattern(updated);
  }

  function move(id: string, direction: number) {
    persist(moveBlockInTree(stored, id, direction));
  }

  function insertBlocks(nextBlocks: PageBlock[], at = insertAt) {
    let parentId = insertParent;
    let index = at;
    if (!parentId && selected && isContainerType(selected.type) && at == null) {
      parentId = selected.id;
      index = (findBlock(stored, selected.id)?.innerBlocks ?? []).length;
    } else if (!parentId && selected && at == null) {
      parentId = findParentId(stored, selected.id) ?? "";
      const siblings = parentId ? findBlock(stored, parentId)?.innerBlocks ?? [] : stored;
      index = siblings.findIndex((item) => item.id === selected.id) + 1;
    }
    persist(insertBlocksInTree(stored, nextBlocks, parentId, index));
    setSelectedId(nextBlocks[0]?.id ?? "");
    setInsertAt(null);
    setInsertParent("");
    setSlashOpen(false);
  }

  function removeBlock(block: PageBlock) {
    if (block.locked) {
      cms?.setToast("Dieser Block ist gesperrt.");
      return;
    }
    if (blockHasContent(block) && !window.confirm("Diesen Abschnitt löschen? Du kannst das über Rückgängig wiederherstellen.")) return;
    if (!cms) return;
    const now = new Date();
    cms.setStudio((studio) => ({
      ...studio,
      trash: [
        {
          id: newStudioId(),
          kind: "block" as const,
          deletedAt: now.toISOString(),
          expiresAt: trashExpiry(now),
          pageId,
          title: block.heading || block.question || "Abschnitt",
          block,
        },
        ...studio.trash,
      ].slice(0, 40),
    }));
    persist(removeBlockFromTree(stored, block.id));
    setSelectedId("");
    cms.setToast("Abschnitt gelöscht.");
  }

  function duplicate(block: PageBlock) {
    if (block.locked) return;
    const copy = cloneBlocks([block])[0];
    if (!copy) return;
    const parentId = findParentId(stored, block.id) ?? "";
    const siblings = parentId ? findBlock(stored, parentId)?.innerBlocks ?? [] : stored;
    const index = siblings.findIndex((item) => item.id === block.id);
    persist(insertBlocksInTree(stored, [{ ...copy, locked: false, patternId: "" }], parentId, index + 1));
    setSelectedId(copy.id);
  }

  function copyBlocks(items: PageBlock[]) {
    try {
      sessionStorage.setItem(CLIP_KEY, JSON.stringify(items));
      cms?.setToast(items.length === 1 ? "Block kopiert." : "Blöcke kopiert.");
    } catch {
      cms?.setToast("Kopieren hat nicht geklappt.");
    }
  }

  function pasteBlocks() {
    try {
      const raw = sessionStorage.getItem(CLIP_KEY);
      if (!raw) {
        cms?.setToast("Es ist noch kein Block kopiert.");
        return;
      }
      const parsed = sanitizeBlockList(JSON.parse(raw) as unknown);
      if (parsed.length === 0) return;
      const parentId = selected ? findParentId(stored, selected.id) ?? "" : "";
      const siblings = parentId ? findBlock(stored, parentId)?.innerBlocks ?? [] : stored;
      const at = selected ? siblings.findIndex((item) => item.id === selected.id) + 1 : null;
      persist(insertBlocksInTree(stored, cloneBlocks(parsed), parentId, at));
    } catch {
      cms?.setToast("Einfügen hat nicht geklappt.");
    }
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = Boolean(target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable));
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        setCodeOpen((value) => !value);
      }
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !typing) {
        event.preventDefault();
        setSlashOpen(true);
        setLeftTab("einfuegen");
        setLeftOpen(true);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d" && selected && !typing) {
        event.preventDefault();
        duplicate(selected);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c" && selected && !typing && !event.shiftKey) {
        copyBlocks([selected]);
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v" && !typing) {
        event.preventDefault();
        pasteBlocks();
      }
      if ((event.key === "Delete" || event.key === "Backspace") && selected && !typing) {
        event.preventDefault();
        removeBlock(selected);
      }
      if (event.key === "Escape") setPaletteOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [blocks, cms, selected]);

  function saveAsPattern() {
    if (!cms || !selected) return;
    const name = window.prompt("Name für das Muster", BLOCK_TYPE_LABEL[selected.type]);
    if (!name?.trim()) return;
    cms.setStudio((studio) => ({
      ...studio,
      patterns: [{ id: newStudioId(), name: name.trim().slice(0, 80), blocks: cloneBlocks([{ ...selected, patternId: "" }]) }, ...studio.patterns].slice(0, 20),
    }));
    cms.setToast("Muster gespeichert. Einfügen geht als Kopie oder synchronisiert.");
  }

  function insertPattern(pattern: SyncedPattern, synced = false) {
    insertBlocks(synced ? syncedInsertBlocks(pattern) : cloneBlocks(pattern.blocks));
    cms?.setToast(synced ? "Synchronisiertes Muster eingefügt." : "Muster als Kopie eingefügt.");
  }

  function renderCanvas(list: PageBlock[], parentId: string, depth: number) {
    return (
      <div className="grid gap-4">
        {list.map((block, index) => {
          const live = liveBlock(block, pageId, cms?.text);
          const headingId = toc.find((item) => item.text === (live.heading || live.question))?.id;
          return (
            <div key={block.id}>
              <button
                type="button"
                className="mb-2 flex w-full items-center justify-center rounded-full border border-dashed border-border py-1 text-xs text-muted-foreground hover:bg-secondary"
                onClick={() => {
                  setInsertAt(index);
                  setInsertParent(parentId);
                  setLeftTab("einfuegen");
                  setLeftOpen(true);
                  setSlashOpen(true);
                }}
              >
                + Block einfügen
              </button>
              <article
                id={live.htmlId || headingId}
                draggable={!block.locked}
                onDragStart={() => setDragId(block.id)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (!dragId || dragId === block.id) return;
                  const fromParent = findParentId(stored, dragId) ?? "";
                  if (fromParent !== parentId) return;
                  const siblings = parentId ? findBlock(stored, parentId)?.innerBlocks ?? [] : stored;
                  const from = siblings.findIndex((item) => item.id === dragId);
                  const to = siblings.findIndex((item) => item.id === block.id);
                  if (from < 0 || to < 0 || siblings[from]?.locked) return;
                  const nextSiblings = [...siblings];
                  const [item] = nextSiblings.splice(from, 1);
                  nextSiblings.splice(to, 0, item);
                  persist(parentId ? updateBlockInTree(stored, parentId, { innerBlocks: nextSiblings }) : nextSiblings);
                  setDragId("");
                }}
                data-cms-block={block.id}
                onClick={(event) => {
                  event.stopPropagation();
                  setSelectedId(block.id);
                  setRightTab("block");
                }}
                className={`relative grid gap-3 rounded-3xl border bg-white p-3 ${live.cssClass} ${block.hidden ? "opacity-50" : ""} ${
                  selectedId === block.id ? "border-primary ring-2 ring-primary/20" : "border-border"
                }`}
                style={{ gridColumn: `span ${Math.min(12, Math.max(1, block.span ?? 12))}` }}
              >
                {selectedId === block.id && !distractionFree ? (
                  <BlockToolbar
                    block={block}
                    onMove={(direction) => move(block.id, direction)}
                    onDuplicate={() => duplicate(block)}
                    onCopy={() => copyBlocks([block])}
                    onRemove={() => removeBlock(block)}
                    onInsertAfter={() => {
                      setInsertAt(index + 1);
                      setInsertParent(parentId);
                      setLeftTab("einfuegen");
                      setLeftOpen(true);
                    }}
                  />
                ) : null}
                {block.patternId ? <p className="text-xs text-muted-foreground">Synchronisiertes Muster</p> : null}
                {comments
                  .filter((pin) => pin.blockId === block.id)
                  .map((pin) => (
                    <p
                      key={pin.id}
                      className="absolute z-10 max-w-[14rem] rounded-2xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm shadow-sm"
                      style={{ left: `${pin.x ?? "8"}%`, top: `${pin.y ?? "8"}%` }}
                    >
                      {pin.text}
                    </p>
                  ))}
                {(block.type === "imageText" || block.type === "cover" || block.imageOn) && selectedId === block.id ? (
                  <div className="grid gap-2 text-sm">
                    <label className="grid gap-2">
                      Bild
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="text-sm"
                        disabled={block.locked}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;
                          setBusyId(block.id);
                          void uploadImageFile(file)
                            .then((uploaded) => patch(block.id, { image: uploaded.url, imageOn: true }))
                            .finally(() => setBusyId(""));
                        }}
                      />
                    </label>
                    <MediaPicker onPick={(url) => patch(block.id, { image: url, imageOn: true })} />
                    {busyId === block.id ? <span className="text-muted-foreground">Bild wird übernommen …</span> : null}
                  </div>
                ) : null}
                {block.type === "gallery" && selectedId === block.id ? (
                  <GalleryMediaPicker
                    onPick={(item) => {
                      if (block.gallery.some((entry) => entry.url === item.url) || block.gallery.length >= 12) return;
                      patch(block.id, { gallery: [...block.gallery, { url: item.url, alt: item.alt }] });
                    }}
                  />
                ) : null}
                {block.type === "faqLink" && selectedId === block.id ? (
                  <p className="text-xs text-muted-foreground">
                    Linkziel: {live.href || "/kontakt"} · Vorschläge: {suggestions.map((item) => item.label).slice(0, 3).join(", ")}
                  </p>
                ) : null}
                {block.type === "group" || block.type === "cover" ? (
                  <div className="grid gap-3">
                    {block.type === "cover" ? <BlockView block={{ ...live, innerBlocks: [] }} pageId={pageId} /> : null}
                    {block.type === "group" && live.heading ? (
                      <p className="text-sm font-medium">{live.heading}</p>
                    ) : null}
                    {depth + 1 < MAX_BLOCK_DEPTH ? renderCanvas(block.innerBlocks ?? [], block.id, depth + 1) : <BlockView block={live} pageId={pageId} />}
                    {selectedId === block.id && depth + 1 < MAX_BLOCK_DEPTH ? (
                      <button
                        type="button"
                        className="w-fit rounded-full border border-dashed border-border px-3 py-1 text-xs"
                        onClick={() => {
                          setInsertParent(block.id);
                          setInsertAt((block.innerBlocks ?? []).length);
                          setLeftTab("einfuegen");
                          setLeftOpen(true);
                        }}
                      >
                        + Block in {BLOCK_TYPE_LABEL[block.type]}
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <BlockView block={live} pageId={pageId} />
                )}
                {selectedId === block.id ? (
                  <button type="button" className="w-fit rounded-full border border-border px-3 py-1 text-xs" onClick={() => setCommentFor(block.id)}>
                    Kommentar
                  </button>
                ) : null}
                {commentFor === block.id ? (
                  <div className="flex flex-wrap gap-2">
                    <input
                      value={commentText}
                      onChange={(event) => setCommentText(event.target.value)}
                      className="min-h-11 flex-1 rounded-2xl border border-border px-3 text-sm"
                      placeholder="Hinweis für die Redaktion"
                    />
                    <button
                      type="button"
                      className="rounded-full border border-border px-3 py-1 text-sm"
                      onClick={() => {
                        if (!cms || !commentText.trim()) return;
                        cms.setStudio((studio) => ({
                          ...studio,
                          comments: [
                            {
                              id: newStudioId(),
                              pageId,
                              blockId: block.id,
                              text: commentText.trim(),
                              createdAt: new Date().toISOString(),
                              resolved: false,
                              x: "8",
                              y: "8",
                            },
                            ...studio.comments,
                          ],
                        }));
                        setCommentText("");
                        setCommentFor("");
                      }}
                    >
                      Pin setzen
                    </button>
                  </div>
                ) : null}
              </article>
            </div>
          );
        })}
        <button
          type="button"
          className="flex w-full items-center justify-center rounded-full border border-dashed border-border py-2 text-sm text-muted-foreground hover:bg-secondary"
          onClick={() => {
            setInsertAt(list.length);
            setInsertParent(parentId);
            setLeftTab("einfuegen");
            setLeftOpen(true);
          }}
        >
          + Block {parentId ? "in diesem Container" : "am Ende"} einfügen
        </button>
      </div>
    );
  }

  return (
    <section className="relative min-w-0 pb-16" aria-label="Weitere Abschnitte" data-cms-section="page-blocks">
      <CommandPalette
        open={paletteOpen}
        patterns={cms?.studio.patterns ?? []}
        extra={[
          { id: "code", label: "Code-Ansicht", run: () => setCodeOpen(true) },
          { id: "site", label: "Website: Kopf- und Fußzeile", run: () => { setRightTab("website"); setRightOpen(true); } },
          { id: "doc", label: "Dokument-Einstellungen", run: () => { setRightTab("dokument"); setRightOpen(true); } },
          { id: "paste", label: "Block einfügen", run: () => pasteBlocks() },
        ]}
        onClose={() => setPaletteOpen(false)}
        onInsert={(type) => {
          if (type === "text") {
            setTextCreateOpen(true);
            return;
          }
          insertBlocks([emptyPageBlock(type, newBlockId())]);
        }}
        onInsertPattern={insertPattern}
      />
      {distractionFree ? null : (
        <div className="sticky top-[4.75rem] z-[80] mb-4 flex flex-wrap items-center gap-2 border-b border-border bg-white/95 px-3 py-2 text-sm backdrop-blur">
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => setLeftOpen((value) => !value)}>
            {leftOpen ? "Liste aus" : "Liste"}
          </button>
          <button
            type="button"
            className="rounded-full border border-primary bg-primary px-3 py-1 text-white"
            onClick={() => {
              setLeftTab("einfuegen");
              setLeftOpen(true);
            }}
          >
            + Block
          </button>
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => pasteBlocks()}>
            Einfügen
          </button>
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => selected && copyBlocks([selected])} disabled={!selected}>
            Kopieren
          </button>
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={saveAsPattern} disabled={!selected}>
            Als Muster
          </button>
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => setPaletteOpen(true)}>
            Befehle
          </button>
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => setCodeOpen((value) => !value)}>
            {codeOpen ? "Visuell" : "Code"}
          </button>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => {
              setRightTab("dokument");
              setRightOpen(true);
            }}
          >
            Dokument
          </button>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => {
              setRightTab("website");
              setRightOpen(true);
            }}
          >
            Website
          </button>
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => setRightOpen((value) => !value)}>
            {rightOpen ? "Seitenleiste aus" : "Seitenleiste"}
          </button>
          <span className="ml-auto text-muted-foreground">
            {cms?.dirty ? "Ungespeichert" : cms?.autosaveAt ? "Autosave aktiv" : "Gespeichert"}
            {blocks.length > 0 ? ` · ${minutes} Min.` : ""}
          </span>
        </div>
      )}

      <div className={`grid gap-4 ${distractionFree ? "" : "lg:grid-cols-[16rem_minmax(0,1fr)_18rem]"}`}>
        {distractionFree || !leftOpen ? null : (
          <aside className="h-fit rounded-3xl border border-border bg-white p-3 lg:sticky lg:top-32">
            <div className="mb-3 flex gap-2 text-sm">
              <button
                type="button"
                className={`rounded-full border px-3 py-1 ${leftTab === "liste" ? "border-primary bg-primary text-white" : "border-border"}`}
                onClick={() => setLeftTab("liste")}
              >
                Liste
              </button>
              <button
                type="button"
                className={`rounded-full border px-3 py-1 ${leftTab === "einfuegen" ? "border-primary bg-primary text-white" : "border-border"}`}
                onClick={() => setLeftTab("einfuegen")}
              >
                Einfügen
              </button>
            </div>
            {leftTab === "liste" ? (
              <BlockOutline
                blocks={blocks}
                selectedId={selectedId}
                onSelect={(id) => {
                  setSelectedId(id);
                  setRightTab("block");
                  document.querySelector(`[data-cms-block="${CSS.escape(id)}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                onMove={(id, direction) => move(id, direction)}
              />
            ) : (
              <BlockInserter
                patterns={cms?.studio.patterns ?? []}
                onInsert={(type) => {
                  if (type === "text") {
                    setTextCreateOpen(true);
                    return;
                  }
                  insertBlocks([emptyPageBlock(type, newBlockId())]);
                }}
                onInsertPattern={insertPattern}
              />
            )}
          </aside>
        )}

        <div className="min-w-0">
          {embeds.length > 0 ? (
            <p className="mb-4 max-w-3xl rounded-2xl border border-border bg-secondary px-4 py-3 text-sm">
              DSGVO-Hinweis: Diese Seite enthält Einbettungen ({embeds.join(", ")}). Bitte nur freigegebene Dienste verwenden.
            </p>
          ) : null}
          {toc.length > 1 ? (
            <nav className="mb-6 max-w-3xl rounded-3xl border border-border p-4" aria-label="Inhalt">
              <p className="text-sm font-medium">Inhalt</p>
              <ol className="mt-2 grid gap-1 text-sm">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="underline">
                      {item.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          ) : null}

          {codeOpen ? (
            <CodeView
              blocks={stored}
              onApply={(next) => {
                persist(next);
                setCodeOpen(false);
                cms?.setToast("Code-Ansicht übernommen.");
              }}
              onClose={() => setCodeOpen(false)}
            />
          ) : (
            renderCanvas(blocks, "", 0)
          )}
          {textCreateOpen ? (
            <div className="mt-4">
              <TextFieldCreate
                onCreate={(block) => {
                  insertBlocks([block]);
                  setTextCreateOpen(false);
                }}
                onCancel={() => setTextCreateOpen(false)}
              />
            </div>
          ) : null}
          {slashOpen ? (
            <div className="mt-4 rounded-3xl border border-border p-4">
              <p className="text-sm font-medium">Schnell einfügen</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {PAGE_BLOCK_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className="rounded-full border border-border px-3 py-1 text-sm"
                    onClick={() => insertBlocks([emptyPageBlock(type, newBlockId())])}
                  >
                    /{BLOCK_TYPE_LABEL[type]}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {distractionFree || !rightOpen ? null : (
          <aside className="h-fit rounded-3xl border border-border bg-white p-3 lg:sticky lg:top-32">
            <div className="mb-3 flex flex-wrap gap-2 text-sm">
              <button
                type="button"
                className={`rounded-full border px-3 py-1 ${rightTab === "block" ? "border-primary bg-primary text-white" : "border-border"}`}
                onClick={() => setRightTab("block")}
              >
                Block
              </button>
              <button
                type="button"
                className={`rounded-full border px-3 py-1 ${rightTab === "dokument" ? "border-primary bg-primary text-white" : "border-border"}`}
                onClick={() => setRightTab("dokument")}
              >
                Dokument
              </button>
              <button
                type="button"
                className={`rounded-full border px-3 py-1 ${rightTab === "website" ? "border-primary bg-primary text-white" : "border-border"}`}
                onClick={() => setRightTab("website")}
              >
                Website
              </button>
            </div>
            {rightTab === "dokument" ? (
              <DocumentSidebar pageId={pageId} />
            ) : rightTab === "website" ? (
              <SiteEditorSlice pageId={pageId} />
            ) : (
              <BlockInspector
                block={selected}
                onPatch={(partial) => selected && patch(selected.id, partial)}
                onTransform={(type: PageBlockType) => selected && persist(updateBlockInTree(stored, selected.id, transformBlock(selected, type)))}
              />
            )}
          </aside>
        )}
      </div>
    </section>
  );
}
