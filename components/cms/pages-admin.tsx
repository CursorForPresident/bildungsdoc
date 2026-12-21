"use client";

import Link from "next/link";
import { useState } from "react";
import { uploadImageFile } from "@/components/cms/upload-file";
import { useCmsOptional } from "@/components/cms/content-provider";
import type { CmsOverrides } from "@/lib/cms/overrides";
import { emptyPageBlock, newBlockId } from "@/lib/cms/page-blocks";
import { emptySitePage, isValidPageSlug, slugifyPageTitle, type SitePage } from "@/lib/cms/site-pages";

export function PagesAdmin({
  overrides,
  onChange,
}: {
  overrides: CmsOverrides;
  onChange: (next: CmsOverrides) => void;
}) {
  const cms = useCmsOptional();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState("");
  const [busySlug, setBusySlug] = useState("");

  function commit(nextPages: SitePage[], pages = overrides.pages) {
    const next = { ...overrides, sitePages: nextPages, pages };
    onChange(next);
    cms?.setSitePages(nextPages);
  }

  function createPage() {
    const nextSlug = (slug || slugifyPageTitle(title)).trim().toLowerCase();
    if (!title.trim()) {
      setStatus("Bitte einen Titel eintragen.");
      return;
    }
    if (!isValidPageSlug(nextSlug)) {
      setStatus("Die Adresse darf nur Kleinbuchstaben, Zahlen und Bindestriche haben und darf keine bestehende Seite sein.");
      return;
    }
    if (overrides.sitePages.some((page) => page.slug === nextSlug)) {
      setStatus("Diese Adresse gibt es schon.");
      return;
    }
    const page = emptySitePage(nextSlug, title);
    const pages = { ...overrides.pages };
    if (!pages[nextSlug]?.length) {
      pages[nextSlug] = [emptyPageBlock("headingText", newBlockId()), emptyPageBlock("imageText", newBlockId())];
    }
    commit([page, ...overrides.sitePages], pages);
    cms?.setPageBlocks(nextSlug, pages[nextSlug] ?? []);
    setTitle("");
    setSlug("");
    setStatus(`Seite /${nextSlug} ist angelegt. Speichern nicht vergessen.`);
  }

  function patch(currentSlug: string, partial: Partial<SitePage>) {
    commit(overrides.sitePages.map((page) => (page.slug === currentSlug ? { ...page, ...partial } : page)));
  }

  function rename(currentSlug: string, nextSlugRaw: string) {
    const nextSlug = nextSlugRaw.trim().toLowerCase();
    if (nextSlug === currentSlug) return;
    if (!isValidPageSlug(nextSlug) || overrides.sitePages.some((page) => page.slug === nextSlug)) {
      setStatus("Neue Adresse ist ungültig oder schon vergeben.");
      return;
    }
    const pages = { ...overrides.pages };
    if (pages[currentSlug]) {
      pages[nextSlug] = pages[currentSlug];
      delete pages[currentSlug];
    }
    commit(
      overrides.sitePages.map((page) => (page.slug === currentSlug ? { ...page, slug: nextSlug } : page)),
      pages,
    );
    if (pages[nextSlug]) cms?.setPageBlocks(nextSlug, pages[nextSlug]);
  }

  function remove(currentSlug: string) {
    if (!window.confirm("Diese Seite löschen?")) return;
    const pages = { ...overrides.pages };
    delete pages[currentSlug];
    commit(
      overrides.sitePages.filter((page) => page.slug !== currentSlug),
      pages,
    );
    cms?.setPageBlocks(currentSlug, []);
    setStatus("Seite ist entfernt. Speichern nicht vergessen.");
  }

  return (
    <section className="mt-8 grid gap-6">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Neue Seiten</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Lege eine eigene Seite mit Titel, Text und Bild an. Danach kannst du unten auf der Seite weitere Abschnitte einfügen.
        </p>
      </div>
      <div className="grid max-w-xl gap-3 rounded-3xl border border-border p-4">
        <label className="grid gap-2 text-sm">
          Titel
          <input
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (!slug) setSlug(slugifyPageTitle(event.target.value));
            }}
            className="min-h-11 rounded-2xl border border-border bg-secondary px-3"
          />
        </label>
        <label className="grid gap-2 text-sm">
          Adresse
          <input
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            placeholder="zum-beispiel-elternabend"
            className="min-h-11 rounded-2xl border border-border bg-secondary px-3"
          />
        </label>
        <button type="button" className="inline-flex min-h-11 items-center justify-center rounded-full border border-primary bg-primary px-4 text-sm text-white" onClick={createPage}>
          Seite anlegen
        </button>
        {status ? <p className="text-sm" role="status">{status}</p> : null}
      </div>
      {overrides.sitePages.length === 0 ? <p className="text-sm text-muted-foreground">Noch keine eigene Seite.</p> : null}
      <div className="grid gap-4">
        {overrides.sitePages.map((page) => (
          <article key={page.slug} className="grid gap-3 rounded-3xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link href={`/${page.slug}`} className="text-sm underline">
                /{page.slug} öffnen
              </Link>
              <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => remove(page.slug)}>
                Löschen
              </button>
            </div>
            <input value={page.title} onChange={(event) => patch(page.slug, { title: event.target.value })} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            <input key={page.slug} defaultValue={page.slug} onBlur={(event) => rename(page.slug, event.target.value)} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            <textarea value={page.lead} onChange={(event) => patch(page.slug, { lead: event.target.value })} rows={3} className="rounded-2xl border border-border px-3 py-2 text-sm" />
            <input value={page.imageAlt} onChange={(event) => patch(page.slug, { imageAlt: event.target.value })} placeholder="Bildbeschreibung" className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            <label className="grid gap-2 text-sm">
              Bild
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="text-sm"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  setBusySlug(page.slug);
                  void uploadImageFile(file)
                    .then((uploaded) => patch(page.slug, { image: uploaded.url }))
                    .catch(() => setStatus("Bild konnte nicht übernommen werden."))
                    .finally(() => setBusySlug(""));
                }}
              />
            </label>
            {busySlug === page.slug ? <p className="text-sm text-muted-foreground">Bild wird übernommen …</p> : null}
            {page.image ? <img src={page.image} alt={page.imageAlt} className="max-h-40 w-full max-w-sm rounded-2xl object-cover object-top" /> : null}
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={page.published} onChange={(event) => patch(page.slug, { published: event.target.checked })} />
              Veröffentlicht
            </label>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={page.inNav} onChange={(event) => patch(page.slug, { inNav: event.target.checked })} />
              In der Navigation zeigen
            </label>
          </article>
        ))}
      </div>
    </section>
  );
}
