"use client";

import { useEffect, useState } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { adminHeaders } from "@/lib/cms/client";
import { missingAltEntries, replaceMediaUrl } from "@/lib/cms/media-replace";
import { DEFAULT_TOKEN_COLORS, newStudioId } from "@/lib/cms/studio";
import { redirectWouldLoop } from "@/lib/cms/redirect-loop";
import { applyPatternToBlocks, emptyPageBlock, newBlockId } from "@/lib/cms/page-blocks";
import type { CmsOverrides } from "@/lib/cms/overrides";
import { keysWithAlias } from "@/lib/cms/image-aliases";

type RevisionItem = { id: string; savedAt: string; label: string; summary: { texts: number; pages: number; sitePages: number } };
type DiffLine = { kind: "same" | "add" | "remove"; text: string };

export function StudioAdmin({
  overrides,
  onChange,
}: {
  overrides: CmsOverrides;
  onChange: (next: CmsOverrides) => void;
}) {
  const cms = useCmsOptional();
  const [status, setStatus] = useState("");
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);
  const [diff, setDiff] = useState<DiffLine[]>([]);
  const [fromUrl, setFromUrl] = useState("");
  const [toUrl, setToUrl] = useState("");
  const [redirectFrom, setRedirectFrom] = useState("");
  const [redirectTo, setRedirectTo] = useState("");
  const [redirectCode, setRedirectCode] = useState<301 | 308>(301);
  const missing = missingAltEntries(overrides);

  useEffect(() => {
    void fetch("/api/admin/revision", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((data: { items?: RevisionItem[] }) => setRevisions(data.items ?? []))
      .catch(() => setStatus("Revisionen konnten nicht geladen werden."));
  }, [overrides.updatedAt]);

  function commit(next: CmsOverrides) {
    onChange(next);
    cms?.replaceOverrides(next);
  }

  return (
    <section className="mt-8 grid gap-8">
      <div>
        <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Studio</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Revisionen, Papierkorb, Weiterleitungen, Muster, Variablen, Rollen und Prüfungen. Speichern schreibt den Stand dauerhaft.
        </p>
        {status ? <p className="mt-2 text-sm">{status}</p> : null}
      </div>

      <div className="rounded-3xl border border-border p-4">
        <h3 className="text-lg font-medium">Rollen</h3>
        <p className="mt-2 text-sm">Aktuelle Rolle: {cms?.role === "editor" ? "Redaktion" : "Administration"}</p>
        <ul className="mt-3 grid gap-1 text-sm text-muted-foreground">
          <li>Redaktion: Texte, Seiten, Blöcke, Medien, Autosave.</li>
          <li>Administration: zusätzlich Revisionen zurücksetzen, Papierkorb leeren, Weiterleitungen, Export.</li>
        </ul>
      </div>

      <div className="rounded-3xl border border-border p-4">
        <h3 className="text-lg font-medium">Revisionen</h3>
        <ul className="mt-3 grid gap-2">
          {revisions.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                {new Date(item.savedAt).toLocaleString("de-DE")} · {item.label} · {item.summary.sitePages} Seiten
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  className="rounded-full border border-border px-3 py-1"
                  onClick={() => {
                    void fetch(`/api/admin/revision?id=${encodeURIComponent(item.id)}&against=current`, {
                      credentials: "same-origin",
                      cache: "no-store",
                    })
                      .then((response) => response.json())
                      .then((data: { diff?: DiffLine[] }) => setDiff(data.diff ?? []));
                  }}
                >
                  Diff
                </button>
                <button
                  type="button"
                  className="rounded-full border border-border px-3 py-1"
                  onClick={() => {
                    if (cms?.role === "editor") {
                      setStatus("Nur Administration darf Revisionen zurücksetzen.");
                      return;
                    }
                    if (!window.confirm("Diese Revision wiederherstellen?")) return;
                    void fetch("/api/admin/revision", {
                      method: "PUT",
                      credentials: "same-origin",
                      headers: adminHeaders(),
                      body: JSON.stringify({ id: item.id }),
                    })
                      .then((response) => response.json())
                      .then((data: { ok?: boolean; overrides?: CmsOverrides; error?: string }) => {
                        if (!data.ok || !data.overrides) {
                          setStatus(data.error || "Wiederherstellen fehlgeschlagen.");
                          return;
                        }
                        cms?.replaceOverrides(data.overrides);
                        setStatus("Revision ist wiederhergestellt.");
                      });
                  }}
                >
                  Zurücksetzen
                </button>
              </span>
            </li>
          ))}
        </ul>
        {diff.length > 0 ? (
          <pre className="mt-3 max-h-64 overflow-auto rounded-2xl bg-secondary p-3 text-xs">
            {diff
              .filter((line) => line.kind !== "same")
              .slice(0, 80)
              .map((line) => `${line.kind === "add" ? "+" : "-"} ${line.text}`)
              .join("\n")}
          </pre>
        ) : null}
      </div>

      <div className="rounded-3xl border border-border p-4">
        <h3 className="text-lg font-medium">Papierkorb (30 Tage)</h3>
        {overrides.studio.trash.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Papierkorb ist leer.</p> : null}
        <ul className="mt-3 grid gap-2">
          {overrides.studio.trash.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                {item.title} · {item.kind} · bis {new Date(item.expiresAt).toLocaleDateString("de-DE")}
              </span>
              <button
                type="button"
                className="rounded-full border border-border px-3 py-1"
                onClick={() => {
                  if (item.kind === "page" && item.page && typeof item.page === "object") {
                    const page = item.page as CmsOverrides["sitePages"][number];
                    commit({
                      ...overrides,
                      sitePages: [page, ...overrides.sitePages.filter((entry) => entry.slug !== page.slug)],
                      pages: item.blocks ? { ...overrides.pages, [item.pageId]: item.blocks } : overrides.pages,
                      studio: { ...overrides.studio, trash: overrides.studio.trash.filter((entry) => entry.id !== item.id) },
                    });
                  }
                  if (item.kind === "block" && item.block) {
                    const current = overrides.pages[item.pageId] ?? [];
                    commit({
                      ...overrides,
                      pages: { ...overrides.pages, [item.pageId]: [...current, item.block] },
                      studio: { ...overrides.studio, trash: overrides.studio.trash.filter((entry) => entry.id !== item.id) },
                    });
                  }
                  if (item.kind === "field" && item.fieldKey) {
                    commit({
                      ...overrides,
                      studio: {
                        ...overrides.studio,
                        hiddenFields: (overrides.studio.hiddenFields ?? []).filter((key) => !keysWithAlias(item.fieldKey || "").includes(key)),
                        trash: overrides.studio.trash.filter((entry) => entry.id !== item.id),
                      },
                    });
                  }
                  if (item.kind === "faq" && item.faq) {
                    void fetch("/api/admin/faqs", {
                      method: "POST",
                      credentials: "same-origin",
                      headers: adminHeaders(),
                      body: JSON.stringify({ restoreFaq: item.faq }),
                    })
                      .then((response) => response.json())
                      .then((data: { ok?: boolean; error?: string }) => {
                        if (!data.ok) {
                          setStatus(data.error || "FAQ konnte nicht wiederhergestellt werden.");
                          return;
                        }
                        commit({
                          ...overrides,
                          studio: { ...overrides.studio, trash: overrides.studio.trash.filter((entry) => entry.id !== item.id) },
                        });
                        setStatus("FAQ ist wiederhergestellt. Speichern nicht vergessen.");
                      });
                    return;
                  }
                  setStatus("Eintrag wiederhergestellt. Speichern nicht vergessen.");
                }}
              >
                Wiederherstellen
              </button>
              <button
                type="button"
                className="rounded-full border border-border px-3 py-1"
                onClick={() => {
                  if (cms?.role === "editor") {
                    setStatus("Nur Administration darf endgültig löschen.");
                    return;
                  }
                  if (!window.confirm("Eintrag endgültig löschen?")) return;
                  commit({
                    ...overrides,
                    studio: { ...overrides.studio, trash: overrides.studio.trash.filter((entry) => entry.id !== item.id) },
                  });
                  setStatus("Eintrag ist endgültig gelöscht. Speichern nicht vergessen.");
                }}
              >
                Endgültig löschen
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-3xl border border-border p-4">
        <h3 className="text-lg font-medium">Weiterleitungen</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-4">
          <input value={redirectFrom} onChange={(event) => setRedirectFrom(event.target.value)} placeholder="/alte-seite" className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
          <input value={redirectTo} onChange={(event) => setRedirectTo(event.target.value)} placeholder="/neue-seite" className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
          <select value={redirectCode} onChange={(event) => setRedirectCode(Number(event.target.value) as 301 | 308)} className="min-h-11 rounded-2xl border border-border px-3 text-sm">
            <option value={301}>301</option>
            <option value={308}>308</option>
          </select>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-2 text-sm"
            onClick={() => {
              if (redirectWouldLoop(overrides.studio.redirects, redirectFrom, redirectTo)) {
                setStatus("Diese Weiterleitung würde eine Schleife erzeugen.");
                return;
              }
              commit({
                ...overrides,
                studio: {
                  ...overrides.studio,
                  redirects: [{ from: redirectFrom, to: redirectTo, code: redirectCode }, ...overrides.studio.redirects],
                },
              });
              setRedirectFrom("");
              setRedirectTo("");
            }}
          >
            Anlegen
          </button>
        </div>
        <ul className="mt-3 grid gap-1 text-sm">
          {overrides.studio.redirects.map((rule) => (
            <li key={`${rule.from}-${rule.to}`} className="flex items-center justify-between gap-2">
              <span>
                {rule.code} {rule.from} → {rule.to}
              </span>
              <button
                type="button"
                className="rounded-full border border-border px-3 py-1 text-xs"
                onClick={() =>
                  commit({
                    ...overrides,
                    studio: {
                      ...overrides.studio,
                      redirects: overrides.studio.redirects.filter((item) => item.from !== rule.from || item.to !== rule.to),
                    },
                  })
                }
              >
                Löschen
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-3xl border border-border p-4">
        <h3 className="text-lg font-medium">Medien ersetzen</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input value={fromUrl} onChange={(event) => setFromUrl(event.target.value)} placeholder="Alte Adresse" className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
          <input value={toUrl} onChange={(event) => setToUrl(event.target.value)} placeholder="Neue Adresse" className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
        </div>
        <button
          type="button"
          className="mt-3 rounded-full border border-border px-4 py-2 text-sm"
          onClick={() => {
            commit(replaceMediaUrl(overrides, fromUrl.trim(), toUrl.trim()));
            setStatus("Medienverweise sind ersetzt. Speichern nicht vergessen.");
          }}
        >
          Überall ersetzen
        </button>
        <p className="mt-3 text-sm">
          Alt-Text fehlt bei {missing.length} Bildern.
          {missing.length > 0 ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs">Prüfung offen</span> : <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-xs">vollständig</span>}
        </p>
      </div>

      <div className="rounded-3xl border border-border p-4">
        <h3 className="text-lg font-medium">Muster / wiederverwendbare Blöcke</h3>
        <button
          type="button"
          className="mt-3 rounded-full border border-border px-4 py-2 text-sm"
          onClick={() => {
            const block = emptyPageBlock("headingText", newBlockId());
            commit({
              ...overrides,
              studio: {
                ...overrides.studio,
                patterns: [{ id: newStudioId(), name: "Textmuster", blocks: [block] }, ...overrides.studio.patterns],
              },
            });
          }}
        >
          Muster aus Textblock anlegen
        </button>
        <ul className="mt-3 grid gap-2 text-sm">
          {overrides.studio.patterns.map((pattern) => (
            <li key={pattern.id} className="flex flex-wrap items-center gap-2">
              <input
                value={pattern.name}
                onChange={(event) =>
                  commit({
                    ...overrides,
                    studio: {
                      ...overrides.studio,
                      patterns: overrides.studio.patterns.map((item) => (item.id === pattern.id ? { ...item, name: event.target.value } : item)),
                    },
                  })
                }
                className="min-h-10 rounded-2xl border border-border px-3"
              />
              <button
                type="button"
                className="rounded-full border border-border px-3 py-1"
                onClick={() => {
                  const pages = { ...overrides.pages };
                  for (const [pageId, blocks] of Object.entries(pages)) {
                    pages[pageId] = applyPatternToBlocks(blocks, pattern.id, pattern.blocks);
                  }
                  commit({ ...overrides, pages });
                  setStatus("Synchronisierte Muster sind aktualisiert.");
                }}
              >
                Instanzen synchronisieren
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-3xl border border-border p-4">
        <h3 className="text-lg font-medium">Design-Tokens</h3>
        <p className="mt-2 text-sm text-muted-foreground">Farben für Text und Flächen. Zurücksetzen stellt die Standardpalette wieder her.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {overrides.studio.tokens.colors.map((color) => (
            <span key={color} className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs">
              <span className="h-4 w-4 rounded-full border border-border" style={{ background: color }} />
              {color}
            </span>
          ))}
        </div>
        <button
          type="button"
          className="mt-3 rounded-full border border-border px-4 py-2 text-sm"
          onClick={() =>
            commit({
              ...overrides,
              studio: { ...overrides.studio, tokens: { colors: [...DEFAULT_TOKEN_COLORS], fonts: [] } },
            })
          }
        >
          Tokens zurücksetzen
        </button>
      </div>

      <div className="rounded-3xl border border-border p-4">
        <h3 className="text-lg font-medium">Variablen</h3>
        <p className="mt-2 text-sm text-muted-foreground">Im Text als {"{{hours}}"}, {"{{phone}}"}, {"{{email}}"} oder {"{{address}}"} verwenden.</p>
        <div className="mt-3 grid gap-3">
          {overrides.studio.variables.map((variable) => (
            <label key={variable.key} className="grid gap-1 text-sm">
              {variable.label} ({`{{${variable.key}}}`})
              <input
                value={variable.value}
                onChange={(event) =>
                  commit({
                    ...overrides,
                    studio: {
                      ...overrides.studio,
                      variables: overrides.studio.variables.map((item) => (item.key === variable.key ? { ...item, value: event.target.value } : item)),
                    },
                  })
                }
                className="min-h-11 rounded-2xl border border-border px-3"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-border p-4">
        <h3 className="text-lg font-medium">JSON-Sicherung</h3>
        <button
          type="button"
          className="mt-3 rounded-full border border-border px-4 py-2 text-sm"
          onClick={() => {
            void fetch("/api/admin/export", { credentials: "same-origin", cache: "no-store" })
              .then((response) => response.json())
              .then((data) => {
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement("a");
                anchor.href = url;
                anchor.download = "bildungsdoc-cms-snapshot.json";
                anchor.click();
                URL.revokeObjectURL(url);
                setStatus("Snapshot ist heruntergeladen.");
              });
          }}
        >
          Snapshot exportieren
        </button>
      </div>
    </section>
  );
}
