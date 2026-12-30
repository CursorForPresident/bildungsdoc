"use client";

import { useEffect, useMemo, useState } from "react";
import { MediaPicker } from "@/components/cms/media-picker";
import { analyzePageSeo, builtInSeoPages, emptyPageSeo, enrichSeoChoice, seoKeyFromPath, type PageSeo, type SeoPageChoice } from "@/lib/cms/page-seo";
import type { CmsOverrides } from "@/lib/cms/overrides";

type Tab = "allgemein" | "analyse" | "social" | "geo";

export function SeoAdmin({
  overrides,
  onChange,
}: {
  overrides: CmsOverrides;
  onChange: (next: CmsOverrides | ((prev: CmsOverrides) => CmsOverrides)) => void;
}) {
  const [blogPages, setBlogPages] = useState<SeoPageChoice[]>([]);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const collected: SeoPageChoice[] = [];
      let page = 1;
      let pages = 1;
      while (page <= pages && page <= 20) {
        const response = await fetch(`/api/admin/blog?page=${page}&pageSize=20`, { credentials: "same-origin", cache: "no-store" });
        if (!response.ok) break;
        const data = (await response.json().catch(() => ({}))) as {
          posts?: Array<{ slug: string; title: string; summary: string }>;
          pages?: number;
        };
        pages = data.pages ?? 1;
        for (const post of data.posts ?? []) {
          collected.push(
            enrichSeoChoice({
              path: `/blog/${post.slug}`,
              label: post.title,
              title: post.title,
              description: post.summary,
            }),
          );
        }
        page += 1;
      }
      if (!cancelled) setBlogPages(collected);
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  const pages = useMemo(() => {
    const custom = overrides.sitePages.map((page) => ({
      path: `/${page.slug}`,
      label: page.title,
      title: page.seoTitle || page.title,
      description: page.seoDescription || page.lead,
    }));
    return [...builtInSeoPages(), ...custom.map((page) => enrichSeoChoice(page)), ...blogPages.map((page) => enrichSeoChoice(page))];
  }, [overrides.sitePages, blogPages]);
  const [path, setPath] = useState(pages[0]?.path ?? "/");
  const [tab, setTab] = useState<Tab>("allgemein");
  const [preview, setPreview] = useState<"mobile" | "desktop">("mobile");
  const current = pages.find((page) => page.path === path) ?? pages[0];
  const key = seoKeyFromPath(current?.path ?? "/");
  const seo = overrides.studio.pageSeo?.[key] ?? emptyPageSeo();
  const title = seo.seoTitle || current?.title || "";
  const description = seo.metaDescription || current?.description || "";
  const keyphrase = seo.focusKeyphrase || current?.keyphrase || "";
  const socialTitle = seo.socialTitle || title;
  const socialDescription = seo.socialDescription || description;
  const checks = analyzePageSeo(
    { ...seo, focusKeyphrase: keyphrase, seoTitle: title, metaDescription: description },
    current?.title ?? "",
    current?.description ?? "",
    current?.path ?? "/",
  );

  function patch(next: Partial<PageSeo>) {
    onChange((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        pageSeo: {
          ...(prev.studio.pageSeo ?? {}),
          [key]: { ...(prev.studio.pageSeo[key] ?? emptyPageSeo()), ...next },
        },
      },
    }));
  }

  if (!current) return <p className="mt-8 text-sm">Keine Seiten für SEO gefunden.</p>;

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="grid gap-2">
        <p className="text-xs tracking-[0.14em] text-muted-foreground">SEITEN</p>
        <div className="grid max-h-[70vh] gap-1 overflow-y-auto">
          {pages.map((page) => (
            <button
              key={page.path}
              type="button"
              onClick={() => setPath(page.path)}
              className={`rounded-2xl border px-3 py-2 text-left text-sm ${path === page.path ? "border-primary bg-primary text-white" : "border-border"}`}
            >
              <span className="block">{page.label}</span>
              <span className={`block text-xs ${path === page.path ? "text-white/80" : "text-muted-foreground"}`}>{page.path}</span>
            </button>
          ))}
        </div>
      </aside>
      <section className="rounded-3xl border border-border p-4 md:p-6">
        <p className="text-xs tracking-[0.14em] text-muted-foreground">SEO & GEO</p>
        <h2 className="mt-2 font-display text-3xl">{current.label}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Hier liegen Fokus-Keyphrase, SEO-Titel, Adresse, Meta-Beschreibung, Social Media und GEO für diese Seite.
        </p>
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="SEO-Bereiche">
          {(
            [
              ["allgemein", "Allgemeine Einstellungen"],
              ["analyse", "Content analysis"],
              ["social", "Social Media"],
              ["geo", "GEO"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-full border px-3 py-2 text-sm ${tab === id ? "border-primary bg-primary text-white" : "border-border"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "allgemein" ? (
          <div className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm">
              Fokus-Keyphrase
              <input value={seo.focusKeyphrase} onChange={(event) => patch({ focusKeyphrase: event.target.value })} maxLength={80} placeholder={current.keyphrase} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={`rounded-full border px-3 py-1 text-sm ${preview === "mobile" ? "border-primary bg-primary text-white" : "border-border"}`} onClick={() => setPreview("mobile")}>
                Mobile result
              </button>
              <button type="button" className={`rounded-full border px-3 py-1 text-sm ${preview === "desktop" ? "border-primary bg-primary text-white" : "border-border"}`} onClick={() => setPreview("desktop")}>
                Desktop result
              </button>
            </div>
            <div className={`rounded-2xl border border-border bg-secondary p-4 ${preview === "desktop" ? "max-w-2xl" : "max-w-sm"}`}>
              <p className="text-xs text-muted-foreground">Example</p>
              <p className="text-xs text-green-800">www.bildungsdoc.de › {current.path === "/" ? "" : current.path.replace(/^\//, "").replace(/\//g, " › ")}</p>
              <p className="mt-1 text-[#1a0dab]">{title}</p>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <label className="grid gap-2 text-sm">
              SEO title
              <input value={seo.seoTitle} onChange={(event) => patch({ seoTitle: event.target.value })} maxLength={70} placeholder={current.title} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            </label>
            <label className="grid gap-2 text-sm">
              Slug
              <input value={current.path === "/" ? "" : current.path.replace(/^\//, "")} readOnly className="min-h-11 rounded-2xl border border-border bg-secondary px-3 text-sm" />
            </label>
            <label className="grid gap-2 text-sm">
              Meta description
              <textarea value={seo.metaDescription} onChange={(event) => patch({ metaDescription: event.target.value })} maxLength={180} placeholder={current.description} rows={3} className="rounded-2xl border border-border px-3 py-2 text-sm" />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={seo.noindex} onChange={(event) => patch({ noindex: event.target.checked })} />
              Nicht indexieren (noindex)
            </label>
          </div>
        ) : null}

        {tab === "analyse" ? (
          <ul className="mt-6 grid gap-2">
            {checks.map((check) => (
              <li key={check.text} className={`rounded-2xl border px-3 py-2 text-sm ${check.ok ? "border-green-700 text-green-800" : "border-border"}`}>
                {check.ok ? "Gut: " : "Prüfen: "}
                {check.text}
              </li>
            ))}
          </ul>
        ) : null}

        {tab === "social" ? (
          <div className="mt-6 grid gap-4">
            <div className="overflow-hidden rounded-2xl border border-border">
              {seo.socialImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={seo.socialImage} alt="" className="h-40 w-full object-cover" />
              ) : (
                <div className="flex h-40 items-center justify-center bg-secondary text-sm text-muted-foreground">Facebook share preview</div>
              )}
              <div className="p-3">
                <p className="text-xs text-muted-foreground">www.bildungsdoc.de</p>
                <p className="font-medium">{socialTitle}</p>
                <p className="text-sm text-muted-foreground">{socialDescription}</p>
              </div>
            </div>
            <div className="grid gap-2 text-sm">
              Bild
              {seo.socialImage ? <p className="truncate text-xs text-muted-foreground">{seo.socialImage}</p> : null}
              <MediaPicker label="Bild aus Mediathek wählen" onPick={(socialImage) => patch({ socialImage })} />
            </div>
            <label className="grid gap-2 text-sm">
              Social title
              <input value={seo.socialTitle} onChange={(event) => patch({ socialTitle: event.target.value })} maxLength={70} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            </label>
            <label className="grid gap-2 text-sm">
              Social description
              <textarea value={seo.socialDescription} onChange={(event) => patch({ socialDescription: event.target.value })} maxLength={180} rows={3} className="rounded-2xl border border-border px-3 py-2 text-sm" />
            </label>
            <div className="overflow-hidden rounded-2xl border border-border">
              {seo.socialImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={seo.socialImage} alt="" className="h-32 w-full object-cover" />
              ) : (
                <div className="flex h-32 items-center justify-center bg-secondary text-sm text-muted-foreground">X share preview</div>
              )}
              <div className="p-3">
                <p className="font-medium">{socialTitle}</p>
                <p className="text-sm text-muted-foreground">{socialDescription}</p>
              </div>
            </div>
          </div>
        ) : null}

        {tab === "geo" ? (
          <div className="mt-6 grid gap-4">
            <p className="text-sm text-muted-foreground">
              GEO beschreibt, für welchen Ort und welches Einzugsgebiet die Seite gilt. Standard ist das Büro in Dresden.
            </p>
            <label className="grid gap-2 text-sm">
              Ort
              <input value={seo.geoPlace} onChange={(event) => patch({ geoPlace: event.target.value })} maxLength={80} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            </label>
            <label className="grid gap-2 text-sm">
              Region
              <input value={seo.geoRegion} onChange={(event) => patch({ geoRegion: event.target.value })} maxLength={80} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            </label>
            <label className="grid gap-2 text-sm">
              Einzugsgebiet
              <input value={seo.geoArea} onChange={(event) => patch({ geoArea: event.target.value })} maxLength={160} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
            </label>
            <p className="text-sm">Blasewitzer Straße 41, 01307 Dresden · 51.0532249, 13.7798566</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
