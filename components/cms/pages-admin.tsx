"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { MediaPicker } from "@/components/cms/media-picker";
import { uploadImageFile } from "@/components/cms/upload-file";
import { useCmsOptional } from "@/components/cms/content-provider";
import type { CmsOverrides } from "@/lib/cms/overrides";
import { newBlockId } from "@/lib/cms/page-blocks";
import {
  emptySitePage,
  isValidPageSlug,
  slugifyPageTitle,
  uniquePageSlug,
  withPageStatus,
  type SitePage,
} from "@/lib/cms/site-pages";
import { mainNav } from "@/lib/main-nav";
import { blocksForTemplate, PAGE_TEMPLATES } from "@/lib/cms/templates";
import { newStudioId, trashExpiry, type PageStatus } from "@/lib/cms/studio";

export function PagesAdmin({
  overrides,
  onChange,
}: {
  overrides: CmsOverrides;
  onChange: (next: CmsOverrides) => void;
}) {
  const cms = useCmsOptional();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState("");
  const [busySlug, setBusySlug] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [template, setTemplate] = useState("article");
  const [wizardOpen, setWizardOpen] = useState(false);
  const slugHint = useMemo(() => {
    const nextSlug = (slug || slugifyPageTitle(title)).trim().toLowerCase();
    if (!title.trim() && !slug.trim()) return "";
    if (!isValidPageSlug(nextSlug)) return "Die Adresse darf nur Kleinbuchstaben, Zahlen und Bindestriche haben und darf keine bestehende Seite sein.";
    if (overrides.sitePages.some((page) => page.slug === nextSlug)) return "Diese Adresse gibt es schon.";
    return `Adresse wird /${nextSlug}`;
  }, [overrides.sitePages, slug, title]);

  function commit(nextPages: SitePage[], pages = overrides.pages) {
    const next = { ...overrides, sitePages: nextPages, pages };
    onChange(next);
    cms?.setSitePages(nextPages);
    return next;
  }

  async function saveThenOpen(next: CmsOverrides, href: string) {
    setStatus("Speichern …");
    const result = await cms?.save(next);
    if (!result?.ok) {
      setStatus(result?.error || "Speichern fehlgeschlagen. Die Seite bleibt ungespeichert.");
      return;
    }
    setStatus("Gespeichert. Seite wird geöffnet.");
    router.push(href);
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
    const page = emptySitePage(nextSlug, title, template);
    const pages = { ...overrides.pages };
    if (!pages[nextSlug]?.length) {
      pages[nextSlug] = blocksForTemplate(template);
    }
    const next = commit([page, ...overrides.sitePages], pages);
    cms?.setPageBlocks(nextSlug, pages[nextSlug] ?? []);
    setTitle("");
    setSlug("");
    setStatus(`Seite /${nextSlug} ist angelegt. Speichern nicht vergessen.`);
    return next;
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
    const studio = cms?.studio ?? overrides.studio;
    cms?.setStudio({
      ...studio,
      redirects: [{ from: `/${currentSlug}`, to: `/${nextSlug}`, code: 301 }, ...studio.redirects.filter((rule) => rule.from !== `/${currentSlug}`)],
    });
    if (pages[nextSlug]) cms?.setPageBlocks(nextSlug, pages[nextSlug]);
  }

  function remove(currentSlug: string) {
    const page = overrides.sitePages.find((item) => item.slug === currentSlug);
    if (!window.confirm("Diese Seite in den Papierkorb legen? Wiederherstellen ist 30 Tage möglich.")) return;
    const pages = { ...overrides.pages };
    const blocks = pages[currentSlug];
    delete pages[currentSlug];
    commit(
      overrides.sitePages.filter((item) => item.slug !== currentSlug),
      pages,
    );
    const now = new Date();
    const studio = cms?.studio ?? overrides.studio;
    cms?.setStudio({
      ...studio,
      trash: [
        {
          id: newStudioId(),
          kind: "page" as const,
          deletedAt: now.toISOString(),
          expiresAt: trashExpiry(now),
          pageId: currentSlug,
          title: page?.title || currentSlug,
          page,
          blocks,
        },
        ...studio.trash,
      ].slice(0, 40),
    });
    cms?.setPageBlocks(currentSlug, []);
    setSelected((current) => current.filter((item) => item !== currentSlug));
    setStatus("Seite liegt im Papierkorb. Speichern nicht vergessen.");
    cms?.setToast("Seite gelöscht.");
  }

  function duplicate(page: SitePage) {
    const nextSlug = uniquePageSlug(`${page.slug}-kopie`, overrides.sitePages.map((item) => item.slug));
    if (!nextSlug) {
      setStatus("Keine freie Adresse für die Kopie.");
      return;
    }
    const copy: SitePage = {
      ...page,
      slug: nextSlug,
      title: `${page.title} (Kopie)`,
      published: false,
      inNav: false,
    };
    const pages = { ...overrides.pages };
    if (overrides.pages[page.slug]) pages[nextSlug] = overrides.pages[page.slug].map((block) => ({ ...block, id: newBlockId() }));
    commit([copy, ...overrides.sitePages], pages);
    if (pages[nextSlug]) cms?.setPageBlocks(nextSlug, pages[nextSlug]);
    setStatus(`Kopie /${nextSlug} ist angelegt und noch unveröffentlicht. Speichern nicht vergessen.`);
  }

  function setPublished(published: boolean) {
    if (selected.length === 0) {
      setStatus("Bitte zuerst Seiten auswählen.");
      return;
    }
    commit(overrides.sitePages.map((page) => (selected.includes(page.slug) ? withPageStatus(page, published ? "published" : "draft") : page)));
    setStatus(published ? "Ausgewählte Seiten sind veröffentlicht. Speichern nicht vergessen." : "Ausgewählte Seiten sind Entwürfe. Speichern nicht vergessen.");
  }

  return (
    <section className="mt-8 grid gap-6">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Neue Seiten</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Neue Seite wie ein Dokument: Titel und Adresse festlegen, als Entwurf schreiben, dann veröffentlichen.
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
        {slugHint ? <p className="text-sm text-muted-foreground">{slugHint}</p> : null}
        <button type="button" className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-4 text-sm" onClick={() => setWizardOpen(true)}>
          Assistent öffnen
        </button>
        {wizardOpen ? (
          <label className="grid gap-2 text-sm">
            Vorlage
            <select value={template} onChange={(event) => setTemplate(event.target.value)} className="min-h-11 rounded-2xl border border-border bg-secondary px-3">
              {PAGE_TEMPLATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} – {item.hint}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <button type="button" className="inline-flex min-h-11 items-center justify-center rounded-full border border-primary bg-primary px-4 text-sm text-white" onClick={() => createPage()}>
          Seite anlegen
        </button>
        {status ? <p className="text-sm" role="status">{status}</p> : null}
      </div>
      {overrides.sitePages.length === 0 ? <p className="text-sm text-muted-foreground">Noch keine eigene Seite.</p> : null}
      {overrides.sitePages.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-full border border-border px-4 py-2 text-sm" onClick={() => setPublished(true)}>
            Auswahl veröffentlichen
          </button>
          <button type="button" className="rounded-full border border-border px-4 py-2 text-sm" onClick={() => setPublished(false)}>
            Auswahl als Entwurf
          </button>
        </div>
      ) : null}
      <div className="grid gap-4">
        {overrides.sitePages.map((page) => (
          <article key={page.slug} className="grid gap-3 rounded-3xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.includes(page.slug)}
                  onChange={(event) =>
                    setSelected((current) => (event.target.checked ? [...current, page.slug] : current.filter((item) => item !== page.slug)))
                  }
                />
                Auswählen
              </label>
              <span className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-full border border-border px-3 py-1 text-sm"
                  onClick={() => void saveThenOpen(overrides, `/${page.slug}`)}
                >
                  Speichern und öffnen
                </button>
                <button
                  type="button"
                  className="rounded-full border border-border px-3 py-1 text-sm"
                  onClick={() => router.push(`/${page.slug}`)}
                >
                  Vorschau
                </button>
                <button
                  type="button"
                  className="rounded-full border border-border px-3 py-1 text-sm"
                  onClick={() => cms?.startWebsiteEdit(`/${page.slug}`)}
                >
                  Auf Website bearbeiten
                </button>
                <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => duplicate(page)}>
                  Duplizieren
                </button>
                <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => remove(page.slug)}>
                  Löschen
                </button>
              </span>
            </div>
            <label className="grid gap-2 text-sm">
              Titel
              <input value={page.title} onChange={(event) => patch(page.slug, { title: event.target.value })} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            </label>
            <label className="grid gap-2 text-sm">
              Adresse
              <input key={page.slug} defaultValue={page.slug} onBlur={(event) => rename(page.slug, event.target.value)} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            </label>
            <label className="grid gap-2 text-sm">
              Einleitung
              <textarea value={page.lead} onChange={(event) => patch(page.slug, { lead: event.target.value })} rows={3} className="rounded-2xl border border-border px-3 py-2 text-sm" />
            </label>
            <label className="grid gap-2 text-sm">
              SEO-Titel
              <input
                value={page.seoTitle ?? ""}
                onChange={(event) => {
                  const value = event.target.value;
                  if (/https?:\/\//i.test(value) && !/bildungsdoc\.(de|vercel\.app)/i.test(value)) {
                    setStatus("SEO-Titel darf keine fremde Domain enthalten.");
                    return;
                  }
                  patch(page.slug, { seoTitle: value });
                }}
                maxLength={70}
                className="min-h-11 rounded-2xl border border-border px-3 text-sm"
              />
            </label>
            <label className="grid gap-2 text-sm">
              SEO-Beschreibung
              <textarea
                value={page.seoDescription ?? ""}
                onChange={(event) => {
                  const value = event.target.value;
                  if (/https?:\/\//i.test(value) && !/bildungsdoc\.(de|vercel\.app)/i.test(value)) {
                    setStatus("SEO-Beschreibung darf keine fremde Domain enthalten.");
                    return;
                  }
                  patch(page.slug, { seoDescription: value });
                }}
                maxLength={180}
                rows={2}
                className="rounded-2xl border border-border px-3 py-2 text-sm"
              />
            </label>
            <p className="text-xs text-muted-foreground">Canonical bleibt /{page.slug} und lässt sich nicht auf eine fremde Domain setzen.</p>
            <div className="rounded-2xl border border-border bg-secondary p-3 text-sm">
              <p className="text-xs tracking-[0.14em] text-muted-foreground">SUCHVORSCHAU</p>
              <p className="mt-2 text-[#1a0dab]">{page.seoTitle || page.title}</p>
              <p className="text-xs text-green-800">bildungsdoc.de/{page.slug}</p>
              <p className="text-muted-foreground">{page.seoDescription || page.lead}</p>
              <p className="mt-3 text-xs tracking-[0.14em] text-muted-foreground">OPEN GRAPH</p>
              <p className="font-medium">{page.seoTitle || page.title}</p>
              <p className="text-muted-foreground">{page.seoDescription || page.lead}</p>
            </div>
            <label className="grid gap-2 text-sm">
              Status
              <select
                value={page.status}
                onChange={(event) => patch(page.slug, withPageStatus(page, event.target.value as PageStatus, page.scheduledAt))}
                className="min-h-11 rounded-2xl border border-border px-3 text-sm"
              >
                <option value="draft">Entwurf</option>
                <option value="scheduled">Geplant</option>
                <option value="published">Veröffentlicht</option>
              </select>
            </label>
            {page.status === "scheduled" ? (
              <label className="grid gap-2 text-sm">
                Veröffentlichung
                <input
                  type="datetime-local"
                  value={page.scheduledAt ? page.scheduledAt.slice(0, 16) : ""}
                  onChange={(event) => patch(page.slug, withPageStatus(page, "scheduled", event.target.value ? new Date(event.target.value).toISOString() : ""))}
                  className="min-h-11 rounded-2xl border border-border px-3 text-sm"
                />
              </label>
            ) : null}
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={page.noindex} onChange={(event) => patch(page.slug, { noindex: event.target.checked })} />
              Nicht indexieren (noindex)
            </label>
            <label className="grid gap-2 text-sm">
              Bildbeschreibung
              <input value={page.imageAlt} onChange={(event) => patch(page.slug, { imageAlt: event.target.value })} placeholder="Bildbeschreibung" className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            </label>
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
            <MediaPicker onPick={(url) => patch(page.slug, { image: url })} />
            {busySlug === page.slug ? <p className="text-sm text-muted-foreground">Bild wird übernommen …</p> : null}
            {page.image ? <img src={page.image} alt={page.imageAlt} className="max-h-40 w-full max-w-sm rounded-2xl object-cover object-top" /> : null}
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={page.status === "published"}
                onChange={(event) => patch(page.slug, withPageStatus(page, event.target.checked ? "published" : "draft"))}
              />
              Veröffentlicht
            </label>
            {page.image && !page.imageAlt ? <p className="text-sm text-amber-800">Alt-Text fehlt. <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs">Prüfung offen</span></p> : null}
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" checked={page.inNav} onChange={(event) => patch(page.slug, { inNav: event.target.checked })} />
              In der Navigation zeigen
            </label>
            {page.inNav ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-2 text-sm">
                  Unterkategorie
                  <select
                    value={page.navParent ?? ""}
                    onChange={(event) => patch(page.slug, { navParent: event.target.value })}
                    className="min-h-11 rounded-2xl border border-border px-3 text-sm"
                  >
                    <option value="">Hauptnavigation</option>
                    {mainNav.map((item) => (
                      <option key={item.href} value={item.href}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm">
                  Reihenfolge
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={page.navOrder ?? 100}
                    onChange={(event) => patch(page.slug, { navOrder: Number(event.target.value) })}
                    className="min-h-11 rounded-2xl border border-border px-3 text-sm"
                  />
                </label>
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
