"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { uploadImageFile } from "@/components/cms/upload-file";
import {
  blockHasContent,
  emptyPageBlock,
  newBlockId,
  PAGE_BLOCK_TYPES,
  type BlockBackground,
  type BlockColumns,
  type BlockSplit,
  type PageBlock,
  type PageBlockType,
} from "@/lib/cms/page-blocks";
import { checkInternalHref } from "@/lib/cms/link-check";
import { emptySitePage, isValidPageSlug, slugifyPageTitle } from "@/lib/cms/site-pages";
import { blocksForTemplate, PAGE_TEMPLATES } from "@/lib/cms/templates";
import { newStudioId, trashExpiry } from "@/lib/cms/studio";
import { collectUnapprovedEmbeds } from "@/lib/cms/gdpr";
import { readingTimeMinutes, tocFromHeadings } from "@/lib/cms/reading";

const TYPE_LABEL: Record<PageBlockType, string> = {
  text: "Textblock",
  headingText: "Überschrift + Text",
  quote: "Zitat / Hinweis",
  imageText: "Bild + Text",
  faqLink: "FAQ- / Link-Zeile",
};

function BlockView({ block, pageId }: { block: PageBlock; pageId: string }) {
  const prefix = `pages.${pageId}.${block.id}`;
  const split = block.split ?? 50;
  const columns = block.columns === 3 ? "md:grid-cols-3" : block.columns === 2 ? undefined : "";
  const splitStyle = block.columns === 2 ? { gridTemplateColumns: `${split}fr ${100 - split}fr` } : undefined;
  const background =
    block.background === "dark" ? "bg-neutral-900 text-white" : block.background === "muted" ? "bg-secondary" : "";
  if (block.type === "quote") {
    return (
      <blockquote className="border-l border-border pl-4">
        <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Hinweis" as="p" multiline className="text-base leading-relaxed" />
      </blockquote>
    );
  }
  if (block.type === "headingText") {
    return (
      <div className={`grid gap-3 ${columns ?? ""} ${background} ${block.background && block.background !== "white" ? "rounded-3xl p-4" : ""}`} style={splitStyle}>
        <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Text" as="p" multiline className="text-base leading-relaxed" />
      </div>
    );
  }
  if (block.type === "imageText") {
    return (
      <div className={`grid gap-4 ${block.columns === 1 ? "" : "md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"} md:items-start`}>
        {block.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={block.image} alt={block.imageAlt} className="max-h-72 w-full rounded-3xl object-cover object-top" />
        ) : (
          <div className="flex min-h-40 items-center justify-center rounded-3xl bg-secondary text-sm text-muted-foreground">Kein Bild</div>
        )}
        <div className="grid gap-3">
          <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
          <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Text" as="p" multiline className="text-base leading-relaxed" />
        </div>
      </div>
    );
  }
  if (block.type === "faqLink") {
    const href = block.href || "/kontakt";
    const external = href.startsWith("http");
    return (
      <div className="border-y border-border py-4">
        <EditableText cmsKey={`${prefix}.question`} value={block.question} label="Frage" as="h3" className="font-medium" />
        <EditableText cmsKey={`${prefix}.answer`} value={block.answer} label="Antwort" as="p" multiline className="mt-2 text-sm leading-relaxed text-muted-foreground" />
        {external ? (
          <a href={href} className="mt-3 inline-flex min-h-11 items-center text-sm underline" rel="noopener noreferrer">
            {block.label || "Mehr erfahren"}
          </a>
        ) : (
          <Link href={href} className="mt-3 inline-flex min-h-11 items-center text-sm underline">
            {block.label || "Mehr erfahren"}
          </Link>
        )}
      </div>
    );
  }
  return <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Text" as="p" multiline className="text-base leading-relaxed" />;
}

export function PageBlocksEditor({ pageId }: { pageId: string }) {
  const router = useRouter();
  const cms = useCmsOptional();
  const blocks = cms?.pageBlocks(pageId) ?? [];
  const [busyId, setBusyId] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [template, setTemplate] = useState("article");
  const [pageError, setPageError] = useState("");
  const [slashOpen, setSlashOpen] = useState(false);
  const [dragId, setDragId] = useState("");
  const [guide, setGuide] = useState("");
  const [commentFor, setCommentFor] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentPos, setCommentPos] = useState({ x: "50", y: "12" });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [snap, setSnap] = useState(false);

  const headings = blocks.map((block) => block.heading || block.question).filter(Boolean);
  const toc = tocFromHeadings(headings);
  const minutes = readingTimeMinutes(blocks.map((block) => `${block.heading} ${block.text} ${block.answer}`).join(" "));
  const embeds = collectUnapprovedEmbeds(
    blocks.flatMap((block) => [block.text, block.href, block.answer]),
    cms?.studio.approvedEmbeds ?? [],
  );
  const comments = (cms?.studio.comments ?? []).filter((pin) => pin.pageId === pageId && !pin.resolved);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      event.preventDefault();
      setSlashOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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

  function update(next: PageBlock[]) {
    cms?.setPageBlocks(pageId, next);
  }

  function patch(id: string, partial: Partial<PageBlock>) {
    update(blocks.map((item) => (item.id === id ? { ...item, ...partial } : item)));
  }

  function move(index: number, direction: number) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    update(next);
  }

  function removeBlock(block: PageBlock) {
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
    update(blocks.filter((item) => item.id !== block.id));
    cms.setToast("Abschnitt gelöscht.");
  }

  function duplicate(block: PageBlock) {
    const copy = { ...block, id: newBlockId() };
    const index = blocks.findIndex((item) => item.id === block.id);
    const next = [...blocks];
    next.splice(index + 1, 0, copy);
    update(next);
  }

  return (
    <section className="section-wrap pb-16" aria-label="Weitere Abschnitte">
      {blocks.length > 0 ? <p className="mb-4 text-sm text-muted-foreground">Lesezeit ca. {minutes} Min.</p> : null}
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
      {embeds.length > 0 ? (
        <p className="mb-4 max-w-3xl rounded-2xl border border-border bg-secondary px-4 py-3 text-sm">
          DSGVO-Hinweis: Diese Seite enthält Einbettungen ({embeds.join(", ")}). Bitte nur freigegebene Dienste verwenden.
        </p>
      ) : null}
      <div className="relative grid max-w-5xl gap-8 md:grid-cols-12">
        {snap ? (
          <div className="pointer-events-none absolute inset-0 hidden grid-cols-12 gap-2 md:grid" aria-hidden>
            {Array.from({ length: 12 }).map((_, index) => (
              <div key={index} className="rounded-xl border border-dashed border-sky-200" />
            ))}
          </div>
        ) : null}
        {blocks.map((block, index) => {
          const prefix = `pages.${pageId}.${block.id}`;
          const live: PageBlock = {
            ...block,
            heading: cms?.text(`${prefix}.heading`, block.heading) ?? block.heading,
            text: cms?.text(`${prefix}.text`, block.text) ?? block.text,
            question: cms?.text(`${prefix}.question`, block.question) ?? block.question,
            answer: cms?.text(`${prefix}.answer`, block.answer) ?? block.answer,
            label: cms?.text(`${prefix}.label`, block.label) ?? block.label,
            href: cms?.text(`${prefix}.href`, block.href) ?? block.href,
            imageAlt: cms?.text(`${prefix}.imageAlt`, block.imageAlt) ?? block.imageAlt,
          };
          const headingId = toc.find((item) => item.text === (live.heading || live.question))?.id;
          return (
            <article
              key={block.id}
              id={headingId}
              draggable
              onDragStart={() => setDragId(block.id)}
              onDragOver={(event) => {
                event.preventDefault();
                const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
                const midY = rect.top + rect.height / 2;
                const midX = rect.left + rect.width / 2;
                setGuide(`${event.clientY < midY ? "oben" : "unten"} · ${event.clientX < midX ? "links" : "rechts"}`);
              }}
              onDrop={() => {
                if (!dragId || dragId === block.id) return;
                const from = blocks.findIndex((item) => item.id === dragId);
                const to = blocks.findIndex((item) => item.id === block.id);
                if (from < 0 || to < 0) return;
                const next = [...blocks];
                const [item] = next.splice(from, 1);
                next.splice(to, 0, item);
                update(next);
                setDragId("");
                setGuide("");
              }}
              className={`relative grid gap-3 ${block.hidden ? "opacity-50" : ""} ${dragId && dragId !== block.id ? "outline outline-1 outline-dashed outline-sky-400" : ""} ${selectedIds.includes(block.id) ? "ring-2 ring-sky-400" : ""}`}
              style={{ gridColumn: `span ${Math.min(12, Math.max(1, block.span ?? 12))}` }}
              onClick={(event) => {
                if (commentFor !== block.id) return;
                const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
                setCommentPos({
                  x: String(Math.round(((event.clientX - rect.left) / rect.width) * 100)),
                  y: String(Math.round(((event.clientY - rect.top) / rect.height) * 100)),
                });
              }}
            >
              {guide && dragId ? (
                <span className="pointer-events-none absolute -top-3 left-0 text-[11px] text-sky-700">Ausrichtung: {guide}</span>
              ) : null}
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {cms?.simpleMode ? (
                  <>
                    <span>{TYPE_LABEL[block.type]}</span>
                    <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => move(index, -1)} disabled={index === 0}>
                      Hoch
                    </button>
                    <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => move(index, 1)} disabled={index === blocks.length - 1}>
                      Runter
                    </button>
                    <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => removeBlock(block)}>
                      Löschen
                    </button>
                  </>
                ) : (
                <>
                <label className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(block.id)}
                    onChange={(event) =>
                      setSelectedIds((current) =>
                        event.target.checked ? [...current, block.id] : current.filter((id) => id !== block.id),
                      )
                    }
                  />
                  {TYPE_LABEL[block.type]}
                </label>
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => move(index, -1)} disabled={index === 0}>
                  Hoch
                </button>
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => move(index, 1)} disabled={index === blocks.length - 1}>
                  Runter
                </button>
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => duplicate(block)}>
                  Duplizieren
                </button>
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => patch(block.id, { hidden: !block.hidden })}>
                  {block.hidden ? "Einblenden" : "Ausblenden"}
                </button>
                <label className="flex items-center gap-1">
                  Spalten
                  <select
                    value={block.columns}
                    onChange={(event) => patch(block.id, { columns: Number(event.target.value) as BlockColumns })}
                    className="rounded-full border border-border px-2 py-1"
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </label>
                {block.columns === 2 ? (
                  <span className="text-xs text-muted-foreground">
                    {(block.split ?? 50) === 50 ? "50/50" : (block.split ?? 50) === 66 ? "66/33" : "33/66"} · Trennlinie ziehen
                  </span>
                ) : null}
                <label className="flex items-center gap-1">
                  Raster
                  <input
                    type="range"
                    min={4}
                    max={12}
                    value={block.span ?? 12}
                    onChange={(event) => {
                      patch(block.id, { span: Number(event.target.value) });
                      setSnap(true);
                    }}
                  />
                  {block.span ?? 12}/12
                </label>
                <select
                  value={block.background ?? "white"}
                  onChange={(event) => patch(block.id, { background: event.target.value as BlockBackground })}
                  className="rounded-full border border-border px-2 py-1"
                >
                  <option value="white">Hintergrund weiß</option>
                  <option value="muted">Hintergrund grau</option>
                  <option value="dark">Hintergrund dunkel</option>
                </select>
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => removeBlock(block)}>
                  Löschen
                </button>
                <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => setCommentFor(block.id)}>
                  Kommentar
                </button>
                </>
                )}
              </div>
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
              {block.columns === 2 ? (
                <button
                  type="button"
                  aria-label="Spaltenbreite ziehen"
                  className="absolute inset-y-10 z-10 hidden w-2 -translate-x-1/2 cursor-col-resize rounded-full bg-sky-500 md:block"
                  style={{ left: `${block.split ?? 50}%` }}
                  onPointerDown={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    const article = event.currentTarget.parentElement;
                    const move = (next: PointerEvent) => {
                      const rect = article?.getBoundingClientRect();
                      if (!rect) return;
                      const raw = ((next.clientX - rect.left) / rect.width) * 100;
                      const snapped = raw < 42 ? 33 : raw > 58 ? 66 : 50;
                      patch(block.id, { split: snapped as BlockSplit });
                      setSnap(true);
                    };
                    const stop = () => {
                      window.removeEventListener("pointermove", move);
                      window.removeEventListener("pointerup", stop);
                    };
                    window.addEventListener("pointermove", move);
                    window.addEventListener("pointerup", stop);
                  }}
                />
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
                            x: commentPos.x,
                            y: commentPos.y,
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
              {block.type === "imageText" ? (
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
                  {busyId === block.id ? <span className="text-muted-foreground">Bild wird übernommen …</span> : null}
                  {!block.imageAlt ? <span className="text-amber-800">Alt-Text fehlt.</span> : null}
                </label>
              ) : null}
              {block.type === "faqLink" ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm">
                    Linkziel
                    <input
                      list={`links-${block.id}`}
                      value={live.href}
                      onChange={(event) => {
                        cms?.setText(`${prefix}.href`, event.target.value);
                        patch(block.id, { href: event.target.value });
                      }}
                      className="min-h-11 rounded-2xl border border-border px-3 text-sm"
                    />
                    <datalist id={`links-${block.id}`}>
                      {suggestions.map((item) => (
                        <option key={item.href} value={item.href}>
                          {item.label}
                        </option>
                      ))}
                    </datalist>
                    <span className={checkInternalHref(live.href, cms?.sitePages ?? []).ok ? "text-muted-foreground" : "text-amber-800"}>
                      {checkInternalHref(live.href || "/kontakt", cms?.sitePages ?? []).reason}
                    </span>
                  </label>
                  <label className="grid gap-1 text-sm">
                    Linktext
                    <input
                      value={live.label}
                      onChange={(event) => {
                        cms?.setText(`${prefix}.label`, event.target.value);
                        patch(block.id, { label: event.target.value });
                      }}
                      className="min-h-11 rounded-2xl border border-border px-3 text-sm"
                    />
                  </label>
                </div>
              ) : null}
              <BlockView block={live} pageId={pageId} />
            </article>
          );
        })}
      </div>
      {selectedIds.length > 1 ? (
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => update(blocks.map((item) => (selectedIds.includes(item.id) ? { ...item, hidden: true } : item)))}
          >
            Auswahl ausblenden
          </button>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => {
              if (!window.confirm("Ausgewählte Abschnitte löschen? Rückgängig bleibt möglich.")) return;
              if (!cms) return;
              const now = new Date();
              const removed = blocks.filter((item) => selectedIds.includes(item.id));
              cms.setStudio((studio) => ({
                ...studio,
                trash: [
                  ...removed.map((block) => ({
                    id: newStudioId(),
                    kind: "block" as const,
                    deletedAt: now.toISOString(),
                    expiresAt: trashExpiry(now),
                    pageId,
                    title: block.heading || block.question || "Abschnitt",
                    block,
                  })),
                  ...studio.trash,
                ].slice(0, 40),
              }));
              update(blocks.filter((item) => !selectedIds.includes(item.id)));
              setSelectedIds([]);
              cms.setToast("Abschnitte gelöscht.");
            }}
          >
            Auswahl löschen
          </button>
        </div>
      ) : null}
      <div className="mt-8 grid max-w-3xl gap-4">
        <div className="flex flex-wrap gap-2">
          {(cms?.simpleMode
            ? ([
                ["text", "+ Textfeld"],
                ["imageText", "+ Bildfeld"],
                ["headingText", "+ Abschnitt"],
              ] as Array<[PageBlockType, string]>)
            : PAGE_BLOCK_TYPES.map((type) => [type, `+ ${TYPE_LABEL[type]}`] as [PageBlockType, string])
          ).map(([type, label]) => (
            <button
              key={type}
              type="button"
              className="rounded-full border border-border px-4 py-2 text-sm"
              onClick={() => update([...blocks, emptyPageBlock(type, newBlockId())])}
            >
              {label}
            </button>
          ))}
          {cms?.simpleMode ? null : (
            <button type="button" className="rounded-full border border-border px-4 py-2 text-sm" onClick={() => setSlashOpen((value) => !value)}>
              / Einfügen
            </button>
          )}
        </div>
        {slashOpen ? (
          <div className="rounded-3xl border border-border p-4">
            <p className="text-sm font-medium">Schnell einfügen</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {PAGE_BLOCK_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  className="rounded-full border border-border px-3 py-1 text-sm"
                  onClick={() => {
                    update([...blocks, emptyPageBlock(type, newBlockId())]);
                    setSlashOpen(false);
                  }}
                >
                  /{type}
                </button>
              ))}
              {(cms?.studio.patterns ?? []).map((pattern) => (
                <button
                  key={pattern.id}
                  type="button"
                  className="rounded-full border border-border px-3 py-1 text-sm"
                  onClick={() => {
                    const copies = pattern.blocks.map((item) => ({ ...item, id: newBlockId(), patternId: pattern.id }));
                    update([...blocks, ...copies]);
                    setSlashOpen(false);
                  }}
                >
                  Muster: {pattern.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <div className="grid gap-3 rounded-3xl border border-border p-4">
          <p className="text-sm font-medium">Neue Seite anlegen</p>
          <label className="grid gap-1 text-sm">
            Titel
            <input
              value={newTitle}
              onChange={(event) => {
                setNewTitle(event.target.value);
                setNewSlug(slugifyPageTitle(event.target.value));
              }}
              className="min-h-11 rounded-2xl border border-border px-3 text-sm"
            />
          </label>
          <label className="grid gap-1 text-sm">
            Adresse
            <input value={newSlug} onChange={(event) => setNewSlug(event.target.value)} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
          </label>
          <label className="grid gap-1 text-sm">
            Vorlage
            <select value={template} onChange={(event) => setTemplate(event.target.value)} className="min-h-11 rounded-2xl border border-border px-3 text-sm">
              {PAGE_TEMPLATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} – {item.hint}
                </option>
              ))}
            </select>
          </label>
          {pageError ? <p className="text-sm text-red-700">{pageError}</p> : null}
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-primary bg-primary px-4 text-sm text-white"
            onClick={() => {
              const slug = (newSlug || slugifyPageTitle(newTitle)).trim().toLowerCase();
              if (!newTitle.trim()) {
                setPageError("Bitte einen Titel eintragen.");
                return;
              }
              if (!isValidPageSlug(slug)) {
                setPageError("Die Adresse ist ungültig oder schon als Seite vorhanden.");
                return;
              }
              if (cms?.sitePages.some((page) => page.slug === slug)) {
                setPageError("Diese Adresse gibt es schon.");
                return;
              }
              if (!cms) {
                setPageError("Admin-Sitzung fehlt.");
                return;
              }
              const nextPages = [emptySitePage(slug, newTitle, template), ...cms.sitePages];
              const nextBlocks = blocksForTemplate(template);
              const nextOverrides = {
                ...cms.overrides,
                sitePages: nextPages,
                pages: { ...cms.overrides.pages, [slug]: nextBlocks },
              };
              cms.setSitePages(nextPages);
              cms.setPageBlocks(slug, nextBlocks);
              setPageError("");
              setNewTitle("");
              setNewSlug("");
              void cms.save(nextOverrides).then((result) => {
                if (!result.ok) {
                  setPageError(result.error || "Speichern fehlgeschlagen. Seite bleibt ungespeichert.");
                  return;
                }
                router.push(`/${slug}`);
              });
            }}
          >
            Seite anlegen und speichern
          </button>
        </div>
      </div>
    </section>
  );
}
