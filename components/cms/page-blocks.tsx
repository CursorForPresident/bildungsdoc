"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { EditableText } from "@/components/cms/editable-text";
import { useCmsOptional } from "@/components/cms/content-provider";
import { uploadImageFile } from "@/components/cms/upload-file";
import {
  emptyPageBlock,
  newBlockId,
  pageIdFromPath,
  PAGE_BLOCK_TYPES,
  type PageBlock,
  type PageBlockType,
} from "@/lib/cms/page-blocks";
import { emptySitePage, isValidPageSlug, slugifyPageTitle } from "@/lib/cms/site-pages";

const TYPE_LABEL: Record<PageBlockType, string> = {
  text: "Textblock",
  headingText: "Überschrift + Text",
  quote: "Zitat / Hinweis",
  imageText: "Bild + Text",
  faqLink: "FAQ- / Link-Zeile",
};

function BlockView({ block, pageId }: { block: PageBlock; pageId: string }) {
  const prefix = `pages.${pageId}.${block.id}`;
  if (block.type === "quote") {
    return (
      <blockquote className="border-l border-border pl-4">
        <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Hinweis" as="p" multiline className="text-base leading-relaxed" />
      </blockquote>
    );
  }
  if (block.type === "headingText") {
    return (
      <div className="grid gap-3">
        <EditableText cmsKey={`${prefix}.heading`} value={block.heading} label="Überschrift" as="h2" className="font-display text-2xl font-medium tracking-[-0.03em]" />
        <EditableText cmsKey={`${prefix}.text`} value={block.text} label="Text" as="p" multiline className="text-base leading-relaxed" />
      </div>
    );
  }
  if (block.type === "imageText") {
    return (
      <div className="grid gap-4 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start">
        {block.image ? (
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

export function PageBlocks({ pageId: forcedId }: { pageId?: string }) {
  const pathname = usePathname() || "/";
  const pageId = forcedId || pageIdFromPath(pathname);
  const router = useRouter();
  const cms = useCmsOptional();
  const blocks = cms?.pageBlocks(pageId) ?? [];
  const editing = Boolean(cms?.editMode);
  const [busyId, setBusyId] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [pageError, setPageError] = useState("");

  if (!editing && blocks.length === 0) return null;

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

  return (
    <section className="section-wrap pb-16" aria-label="Weitere Abschnitte">
      <div className="grid max-w-3xl gap-8">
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
          return (
            <article key={block.id} className="grid gap-3">
              {editing ? (
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-muted-foreground">{TYPE_LABEL[block.type]}</span>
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
                      if (window.confirm("Diesen Abschnitt löschen?")) update(blocks.filter((item) => item.id !== block.id));
                    }}
                  >
                    Löschen
                  </button>
                </div>
              ) : null}
              {editing && block.type === "imageText" ? (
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
                </label>
              ) : null}
              {editing && block.type === "faqLink" ? (
                <div className="grid gap-2 sm:grid-cols-2">
                  <label className="grid gap-1 text-sm">
                    Linkziel
                    <input
                      value={live.href}
                      onChange={(event) => {
                        cms?.setText(`${prefix}.href`, event.target.value);
                        patch(block.id, { href: event.target.value });
                      }}
                      className="min-h-11 rounded-2xl border border-border px-3 text-sm"
                    />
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
      {editing ? (
        <div className="mt-8 grid max-w-3xl gap-4">
          <div className="flex flex-wrap gap-2">
            {PAGE_BLOCK_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                className="rounded-full border border-border px-4 py-2 text-sm"
                onClick={() => update([...blocks, emptyPageBlock(type, newBlockId())])}
              >
                + {TYPE_LABEL[type]}
              </button>
            ))}
          </div>
          <div className="grid gap-3 rounded-3xl border border-border p-4">
            <p className="text-sm font-medium">Neue Seite mit Bild und Text</p>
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
              <input
                value={newSlug}
                onChange={(event) => setNewSlug(event.target.value)}
                className="min-h-11 rounded-2xl border border-border px-3 text-sm"
              />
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
                cms?.setSitePages([emptySitePage(slug, newTitle), ...(cms.sitePages ?? [])]);
                cms?.setPageBlocks(slug, [emptyPageBlock("headingText", newBlockId()), emptyPageBlock("imageText", newBlockId())]);
                setPageError("");
                setNewTitle("");
                setNewSlug("");
                router.push(`/${slug}`);
              }}
            >
              Seite anlegen
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
