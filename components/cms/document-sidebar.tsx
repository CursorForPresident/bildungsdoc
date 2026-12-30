"use client";

import { useCmsOptional } from "@/components/cms/content-provider";
import { withPageStatus, type SitePage } from "@/lib/cms/site-pages";
import type { PageStatus } from "@/lib/cms/studio";

export function DocumentSidebar({ pageId }: { pageId: string }) {
  const cms = useCmsOptional();
  const page = cms?.sitePages.find((item) => item.slug === pageId);
  const seo = cms?.studio.pageSeo?.[pageId === "home" ? "/" : `/${pageId.replace(/\./g, "/")}`];

  function patchPage(partial: Partial<SitePage>) {
    if (!cms || !page) return;
    cms.setSitePages(cms.sitePages.map((item) => (item.slug === page.slug ? { ...item, ...partial } : item)));
  }

  return (
    <div className="grid gap-3 text-sm">
      <p className="font-medium">Dokument</p>
      <p className="text-muted-foreground">Seite: {page?.title || (pageId === "home" ? "Startseite" : pageId)}</p>
      {page ? (
        <>
          <label className="grid gap-1">
            Titel
            <input
              value={page.title}
              onChange={(event) => patchPage({ title: event.target.value })}
              className="min-h-11 rounded-2xl border border-border px-3"
            />
          </label>
          <label className="grid gap-1">
            Vorspann
            <textarea
              value={page.lead}
              onChange={(event) => patchPage({ lead: event.target.value })}
              rows={3}
              className="rounded-2xl border border-border px-3 py-2"
            />
          </label>
          <label className="grid gap-1">
            Status
            <select
              value={page.status}
              onChange={(event) => patchPage(withPageStatus(page, event.target.value as PageStatus))}
              className="min-h-11 rounded-2xl border border-border px-3"
            >
              <option value="draft">Entwurf</option>
              <option value="scheduled">Geplant</option>
              <option value="published">Veröffentlicht</option>
            </select>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={page.inNav} onChange={(event) => patchPage({ inNav: event.target.checked })} />
            In der Navigation zeigen
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={page.noindex} onChange={(event) => patchPage({ noindex: event.target.checked })} />
            Nicht indexieren
          </label>
          <label className="grid gap-1">
            SEO-Titel
            <input
              value={page.seoTitle}
              onChange={(event) => patchPage({ seoTitle: event.target.value })}
              className="min-h-11 rounded-2xl border border-border px-3"
            />
          </label>
          <label className="grid gap-1">
            SEO-Beschreibung
            <textarea
              value={page.seoDescription}
              onChange={(event) => patchPage({ seoDescription: event.target.value })}
              rows={3}
              className="rounded-2xl border border-border px-3 py-2"
            />
          </label>
        </>
      ) : (
        <p className="text-muted-foreground">
          Feste Seiten behalten Titel und SEO in der Übersicht. Zusätzliche Blöcke bearbeitest du hier auf der Seite.
        </p>
      )}
      {seo ? (
        <p className="rounded-2xl bg-secondary px-3 py-2 text-xs text-muted-foreground">
          SEO-Fokus: {seo.focusKeyphrase || "noch leer"} · {seo.seoTitle || "kein Extra-Titel"}
        </p>
      ) : null}
    </div>
  );
}
