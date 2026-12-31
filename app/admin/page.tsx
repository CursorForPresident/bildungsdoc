"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CircleHelp, LogOut, Pencil, Save, Search, Upload } from "lucide-react";
import { AdminFeatureNotice } from "@/components/cms/admin-feature-notice";
import { AdminTutorial } from "@/components/cms/admin-tutorial";
import { BlogAdmin } from "@/components/cms/blog-admin";
import { BlocksAdmin } from "@/components/cms/blocks-admin";
import { FaqAdmin } from "@/components/cms/faq-admin";
import { PagesAdmin } from "@/components/cms/pages-admin";
import { SeoAdmin } from "@/components/cms/seo-admin";
import { InboxAdmin } from "@/components/cms/inbox-admin";
import { MediaAdmin } from "@/components/cms/media-admin";
import { StatusAdmin } from "@/components/cms/status-admin";
import { CalendarAdmin } from "@/components/cms/calendar-admin";
import { CommentsAdmin } from "@/components/cms/comments-admin";
import { CountriesMapAdmin } from "@/components/cms/countries-map-admin";
import { StudioAdmin } from "@/components/cms/studio-admin";
import { useCmsOptional } from "@/components/cms/content-provider";
import { ADMIN_RATE_MS } from "@/lib/cms/constants";
import { adminHeaders } from "@/lib/cms/client";
import { buildTextCatalog, defaultTextValue } from "@/lib/cms/catalog";
import { emptyOverrides, normalizeOverrides, type CmsOverrides } from "@/lib/cms/overrides";
import { editPageChoices, hrefForAdminGroup, readLastEditPath } from "@/lib/cms/edit-path";

export default function AdminPage() {
  const cms = useCmsOptional();
  const [authed, setAuthed] = useState(false);
  const [ready, setReady] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [configError, setConfigError] = useState("");
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const [waitMs, setWaitMs] = useState(0);
  const [status, setStatus] = useState("");
  const [group, setGroup] = useState("Marke");
  const [query, setQuery] = useState("");
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [featureDismissed, setFeatureDismissed] = useState(false);
  const [autosaveItems, setAutosaveItems] = useState<Array<{ id: string; savedAt: string; label: string }>>([]);
  const [area, setArea] = useState<"seite" | "eigene" | "bloecke" | "blog" | "faq" | "seo" | "termine" | "anfragen" | "medien" | "karte" | "kommentare" | "studio" | "sicherung" | "status">("seite");
  const [adminQuery, setAdminQuery] = useState("");
  const [findText, setFindText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const [editPickerOpen, setEditPickerOpen] = useState(false);
  const [editPickerQuery, setEditPickerQuery] = useState("");
  const [lastEditPath, setLastEditPath] = useState("/");
  const [serverHits, setServerHits] = useState<Array<{ kind: string; label: string; href: string; detail: string }>>([]);
  const [revisionLabel, setRevisionLabel] = useState("");
  const overrides = cms?.overrides ?? emptyOverrides();
  const setOverrides = (next: CmsOverrides | ((prev: CmsOverrides) => CmsOverrides)) => {
    if (!cms) return;
    cms.replaceOverrides(typeof next === "function" ? next(cms.overrides) : next);
  };
  const importRef = useRef<HTMLInputElement>(null);

  const texts = useMemo(() => buildTextCatalog(), []);
  const groups = useMemo(() => [...new Set(texts.map((item) => item.group))], [texts]);

  const dirty = Boolean(cms?.dirty);
  const featureOpen =
    authed &&
    !featureDismissed &&
    (() => {
      if (typeof window === "undefined") return false;
      try {
        return localStorage.getItem("bd_cms_autosave_feature_v1") !== "1";
      } catch {
        return true;
      }
    })();

  function closeFeatureNotice() {
    try {
      localStorage.setItem("bd_cms_autosave_feature_v1", "1");
    } catch {
      // ignore
    }
    setFeatureDismissed(true);
  }

  useEffect(() => {
    void (async () => {
      try {
        const [sessionRes, contentRes] = await Promise.all([
          fetch("/api/admin/session", { credentials: "same-origin", cache: "no-store" }),
          fetch("/api/admin/content", { credentials: "same-origin", cache: "no-store" }),
        ]);
        const session = (await sessionRes.json().catch(() => ({}))) as { ok?: boolean };
        setAuthed(Boolean(session.ok));
        setConfigured(true);
        setConfigError("");
        if (session.ok && contentRes.ok) {
          void cms?.refresh();
        }
      } catch {
        setError("Admin-APIs nicht erreichbar.");
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (waitMs <= 0) return;
    const id = window.setInterval(() => setWaitMs((value) => Math.max(0, value - 250)), 250);
    return () => window.clearInterval(id);
  }, [waitMs]);

  useEffect(() => {
    if (!authed) return;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "s") return;
      event.preventDefault();
      void save();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authed, cms, dirty]);

  useEffect(() => {
    if (!authed || area !== "sicherung") return;
    void fetch("/api/admin/revision", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((data: { previousUpdatedAt?: string | null }) => {
        setRevisionLabel(data.previousUpdatedAt ? new Date(data.previousUpdatedAt).toLocaleString("de-DE") : "Noch keine vorherige Speicherung.");
      })
      .catch(() => setRevisionLabel("Vorherige Speicherung nicht lesbar."));
    void fetch("/api/admin/autosave", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((data: { items?: Array<{ id: string; savedAt: string; label: string }> }) => {
        setAutosaveItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => setAutosaveItems([]));
  }, [area, authed]);

  async function login() {
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify({ key }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        waitMs?: number;
      };
      if (typeof data.waitMs === "number") setWaitMs(data.waitMs);
      else setWaitMs(ADMIN_RATE_MS);
      if (!data.ok) {
        setError(data.error || "Login fehlgeschlagen.");
        return;
      }
      setAuthed(true);
      setKey("");
      void cms?.refresh();
    } catch {
      setError("Netzwerkfehler beim Login.");
      setWaitMs(ADMIN_RATE_MS);
    }
  }

  async function save() {
    setStatus("Speichern …");
    const result = await cms?.save();
    setStatus(result?.ok ? "Gespeichert." : result?.error || "Speichern fehlgeschlagen.");
  }

  async function importJson(file: File | undefined) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as CmsOverrides | { overrides?: CmsOverrides };
      const payload = "overrides" in parsed && parsed.overrides ? parsed.overrides : (parsed as CmsOverrides);
      const response = await fetch("/api/admin/import", {
        method: "POST",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify({ dryRun: true, overrides: payload }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        summary?: { texts: number; pages: number; sitePages: number };
        diff?: Array<{ kind: string; text: string }>;
        overrides?: CmsOverrides;
      };
      if (!data.ok || !data.overrides) {
        setStatus(data.error || "Import-Prüfung fehlgeschlagen.");
        return;
      }
      const preview = (data.diff ?? []).slice(0, 8).map((line) => `${line.kind}: ${line.text}`).join("\n");
      if (!window.confirm(`Dry-Run: ${data.summary?.texts ?? 0} Texte, ${data.summary?.sitePages ?? 0} Seiten.\n${preview}\nImport jetzt laden?`)) {
        setStatus("Import abgebrochen.");
        return;
      }
      setOverrides(normalizeOverrides(data.overrides));
      setStatus("Import geladen – jetzt speichern.");
    } catch {
      setStatus("Import fehlgeschlagen.");
    }
  }

  async function resetAll() {
    if (!window.confirm("Alle Overrides leeren und speichern?")) return;
    const empty = emptyOverrides();
    setOverrides(empty);
    setStatus("Speichern …");
    const result = await cms?.save(empty);
    setStatus(result?.ok ? "Zurückgesetzt." : result?.error || "Zurücksetzen fehlgeschlagen.");
  }

  if (!ready) {
    return (
      <main className="section-wrap flex min-h-[80svh] items-center py-16 text-foreground">
        <p className="text-sm text-muted-foreground">Admin wird geladen …</p>
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="section-wrap flex min-h-[80svh] items-center py-16 text-foreground">
        <div className="mx-auto w-full max-w-sm rounded-3xl border border-border p-6">
          <h1 className="font-display text-3xl font-medium tracking-[-0.03em]">Admin</h1>
          <p className="mt-2 text-sm text-muted-foreground">Zugangsschlüssel</p>
          {!configured ? (
            <p className="mt-4 text-sm text-red-600">{configError || "Nicht konfiguriert."}</p>
          ) : null}
          <input
            type="password"
            autoComplete="off"
            spellCheck={false}
            maxLength={24}
            value={key}
            onChange={(event) => setKey(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && key.length > 0 && waitMs <= 0 && configured) {
                void login();
              }
            }}
            className="mt-5 min-h-12 w-full rounded-2xl border border-border bg-secondary px-4 font-mono text-sm tracking-widest"
          />
          {waitMs > 0 ? <p className="mt-2 text-xs text-muted-foreground">{(waitMs / 1000).toFixed(1)}s</p> : null}
          {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
          <button
            type="button"
            disabled={!configured || key.length === 0 || waitMs > 0}
            onClick={() => void login()}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-primary bg-primary text-sm font-medium text-white disabled:opacity-40"
          >
            Einloggen
          </button>
          <Link href="/" className="mt-4 inline-flex min-h-11 items-center text-sm underline">
            Zurück
          </Link>
        </div>
      </main>
    );
  }

  const needle = query.trim().toLowerCase();
  const visibleTexts =
    group === "Bilder"
      ? []
      : texts.filter((item) => {
          if (item.group !== group) return false;
          if (!needle) return true;
          return `${item.label} ${item.key}`.toLowerCase().includes(needle);
        });

  return (
    <main className="section-wrap py-10 text-foreground md:py-14">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="font-display text-4xl font-medium tracking-[-0.03em]">Übersicht</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {dirty
              ? cms?.autosaveAt
                ? "Automatisch gespeichert"
                : "Wird automatisch gespeichert …"
              : "Alles gespeichert"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-tutorial="edit-site"
            onClick={() => {
              setLastEditPath(readLastEditPath());
              setEditPickerQuery("");
              setEditPickerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary bg-primary px-4 py-2 text-sm text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
            Website bearbeiten
          </button>
          <button
            type="button"
            onClick={() => setTutorialOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm"
          >
            <CircleHelp className="h-3.5 w-3.5" />
            Tutorial
          </button>
          <button
            type="button"
            data-tutorial="save"
            onClick={() => void save()}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary bg-primary px-4 py-2 text-sm text-white"
          >
            <Save className="h-3.5 w-3.5" />
            Speichern
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm"
            onClick={async () => {
              await cms?.logout();
              setAuthed(false);
            }}
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {status ? (
        <p className="mt-4 rounded-2xl border border-border bg-secondary px-4 py-3 text-sm" role="status">
          {status}
        </p>
      ) : null}

      {editPickerOpen ? (
        <div className="fixed inset-0 z-[130] flex items-end justify-center bg-black/40 p-4 min-[720px]:items-center" role="dialog" aria-modal="true" aria-labelledby="edit-picker-title">
          <div className="max-h-[85vh] w-full max-w-lg overflow-auto rounded-3xl border border-border bg-white p-5 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="edit-picker-title" className="font-display text-2xl font-medium tracking-[-0.03em]">
                  Seite zum Bearbeiten wählen
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">Die Stifte öffnen sich auf der gewählten Seite.</p>
              </div>
              <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => setEditPickerOpen(false)}>
                Schließen
              </button>
            </div>
            <button
              type="button"
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-primary bg-primary px-4 text-sm text-white"
              onClick={() => {
                setEditPickerOpen(false);
                cms?.startWebsiteEdit(lastEditPath);
              }}
            >
              Zuletzt geöffnet: {lastEditPath}
            </button>
            <input
              value={editPickerQuery}
              onChange={(event) => setEditPickerQuery(event.target.value)}
              placeholder="Seite suchen"
              className="mt-4 min-h-11 w-full rounded-2xl border border-border bg-secondary px-3 text-sm"
            />
            <ul className="mt-3 grid gap-2">
              {editPageChoices(overrides.sitePages)
                .filter((item) => `${item.label} ${item.href}`.toLowerCase().includes(editPickerQuery.trim().toLowerCase()))
                .map((item) => (
                  <li key={item.href}>
                    <button
                      type="button"
                      className="flex min-h-11 w-full items-center justify-between rounded-2xl border border-border px-3 text-left text-sm"
                      onClick={() => {
                        setEditPickerOpen(false);
                        cms?.startWebsiteEdit(item.href);
                      }}
                    >
                      <span>{item.label}</span>
                      <span className="text-muted-foreground">{item.href}</span>
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Admin-Bereiche">
        {(
          [
            ["seite", "Seiten"],
            ["eigene", "Neue Seiten"],
            ["bloecke", "Blöcke"],
            ["blog", "Blog"],
            ["faq", "FAQ"],
            ["seo", "SEO & GEO"],
            ["termine", "Termine"],
            ["anfragen", "Anfragen"],
            ["medien", "Medien"],
            ["karte", "Länderkarte"],
            ["kommentare", "Kommentare"],
            ["studio", "Studio"],
            ["sicherung", "Sicherung"],
            ["status", "Status"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={area === id}
            onClick={() => {
              if (dirty && area !== id && !window.confirm("Es gibt ungespeicherte Änderungen. Bereich trotzdem wechseln?")) return;
              setArea(id);
            }}
            className={`rounded-full border px-4 py-2 text-sm ${area === id ? "border-primary bg-primary text-white" : "border-border"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="relative mt-6 block max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={adminQuery}
          onChange={(event) => {
            const value = event.target.value;
            setAdminQuery(value);
            if (value.trim().length < 2) {
              setServerHits([]);
              return;
            }
            void fetch(`/api/admin/search?q=${encodeURIComponent(value.trim())}`, { credentials: "same-origin", cache: "no-store" })
              .then((response) => response.json())
              .then((data: { hits?: Array<{ kind: string; label: string; href: string; detail: string }> }) => setServerHits(data.hits ?? []))
              .catch(() => setServerHits([]));
          }}
          placeholder="Admin durchsuchen: Seiten, Texte, Bereiche"
          className="min-h-11 w-full rounded-2xl border border-border bg-secondary pl-10 pr-4 text-sm"
        />
      </label>
      {adminQuery.trim() ? (
        <ul className="mt-3 grid max-w-xl gap-2">
          {(serverHits.length > 0
            ? serverHits
            : [
                ...overrides.sitePages
                  .filter((page) => `${page.title} ${page.slug}`.toLowerCase().includes(adminQuery.trim().toLowerCase()))
                  .map((page) => ({ kind: "page", label: page.title, href: `/${page.slug}`, detail: page.slug })),
                ...texts
                  .filter((item) => `${item.label} ${item.key}`.toLowerCase().includes(adminQuery.trim().toLowerCase()))
                  .slice(0, 8)
                  .map((item) => ({ kind: "text", label: item.label, href: "/admin", detail: item.group })),
              ]
          ).map((item) => (
            <li key={`${item.kind}-${item.label}-${item.detail}`}>
              <button
                type="button"
                className="text-sm underline"
                onClick={() => {
                  if (item.kind === "page") setArea("eigene");
                  else if (item.kind === "blog") setArea("blog");
                  else if (item.kind === "faq") setArea("faq");
                  else if (item.kind === "event") setArea("termine");
                  else if (item.kind === "trash" || item.kind === "redirect") setArea("studio");
                  else setArea("seite");
                }}
              >
                {item.kind}: {item.label} ({item.detail})
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {area === "medien" ? <MediaAdmin /> : null}
      {area === "karte" ? <CountriesMapAdmin /> : null}
      {area === "kommentare" ? <CommentsAdmin /> : null}
      {area === "studio" ? <StudioAdmin overrides={overrides} onChange={setOverrides} /> : null}
      {area === "status" ? <StatusAdmin /> : null}

      {area === "eigene" ? <PagesAdmin overrides={overrides} onChange={setOverrides} /> : null}
      {area === "bloecke" ? <BlocksAdmin overrides={overrides} onChange={setOverrides} /> : null}
      {area === "faq" ? <FaqAdmin /> : null}
      {area === "seo" ? <SeoAdmin overrides={overrides} onChange={setOverrides} /> : null}
      {area === "termine" ? <CalendarAdmin overrides={overrides} onChange={setOverrides} /> : null}
      {area === "anfragen" ? <InboxAdmin /> : null}
      {area === "blog" ? (
        <div className="mt-8">
          <BlogAdmin />
        </div>
      ) : null}

      {area === "seite" ? (
        <>
      <label className="relative mt-8 block max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Suchen …"
          className="min-h-11 w-full rounded-2xl border border-border bg-secondary pl-10 pr-4 text-sm"
        />
      </label>

      <div className="mt-4 flex flex-wrap gap-2">
        {groups.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setGroup(name)}
            className={`rounded-full border px-3 py-2 text-sm ${
              group === name ? "border-primary bg-primary text-white" : "border-border"
            }`}
          >
            {name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setGroup("Bilder")}
          className={`rounded-full border px-3 py-2 text-sm ${
            group === "Bilder" ? "border-primary bg-primary text-white" : "border-border"
          }`}
        >
          Bilder
        </button>
      </div>
      <button
        type="button"
        className="mt-4 inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm"
        onClick={() => cms?.startWebsiteEdit(hrefForAdminGroup(group))}
      >
        {group} auf der Website bearbeiten
      </button>

      <div className="mt-6 grid gap-3 rounded-3xl border border-border p-4">
        <p className="text-sm font-medium">Suchen und ersetzen</p>
        <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
          <input value={findText} onChange={(event) => setFindText(event.target.value)} placeholder="Suchen" className="min-h-11 rounded-2xl border border-border bg-secondary px-3 text-sm" />
          <input value={replaceText} onChange={(event) => setReplaceText(event.target.value)} placeholder="Ersetzen durch" className="min-h-11 rounded-2xl border border-border bg-secondary px-3 text-sm" />
          <button
            type="button"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-border px-4 text-sm"
            onClick={() => {
              const needle = findText.trim();
              if (!needle) {
                setStatus("Bitte einen Suchtext eintragen.");
                return;
              }
              const textsNext = { ...overrides.texts };
              let hits = 0;
              for (const item of texts) {
                const current = textsNext[item.key] ?? defaultTextValue(item.key);
                if (!current.includes(needle)) continue;
                textsNext[item.key] = current.split(needle).join(replaceText);
                hits += 1;
              }
              if (hits === 0) {
                setStatus("Kein Treffer.");
                return;
              }
              setOverrides({ ...overrides, texts: textsNext });
              setStatus(`${hits} Texte ersetzt. Speichern nicht vergessen.`);
            }}
          >
            Ersetzen
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        {group === "Bilder" ? (
          <p className="rounded-3xl border border-border p-4 text-sm leading-relaxed">
            Bilder wechselst du auf der Website. „Website bearbeiten“ öffnet die Seite, der Stift am Bild nimmt die Datei entgegen.
          </p>
        ) : visibleTexts.map((item) => {
              const fallback = defaultTextValue(item.key);
              const value = overrides.texts[item.key] ?? fallback;
              return (
                <label key={item.key} className="rounded-3xl border border-border p-4">
                  <span className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{item.label}</span>
                    <button
                      type="button"
                      className="text-xs underline"
                      onClick={(event) => {
                        event.preventDefault();
                        setOverrides((prev) => {
                          const texts = { ...prev.texts };
                          delete texts[item.key];
                          const styles = { ...prev.styles };
                          delete styles[item.key];
                          return { ...prev, texts, styles };
                        });
                        setStatus(`${item.label} ist wieder der Ausgangstext.`);
                      }}
                    >
                      Zurücksetzen
                    </button>
                  </span>
                  <span className="mt-2 block text-xs text-muted-foreground">{value.length} Zeichen</span>
                  {item.multiline ? (
                    <textarea
                      className="mt-3 min-h-28 w-full rounded-2xl border border-border bg-secondary px-3 py-2 text-sm"
                      value={value}
                      onChange={(event) =>
                        setOverrides((prev) => ({
                          ...prev,
                          texts: { ...prev.texts, [item.key]: event.target.value },
                        }))
                      }
                    />
                  ) : (
                    <input
                      className="mt-3 min-h-11 w-full rounded-2xl border border-border bg-secondary px-3 text-sm"
                      value={value}
                      onChange={(event) =>
                        setOverrides((prev) => ({
                          ...prev,
                          texts: { ...prev.texts, [item.key]: event.target.value },
                        }))
                      }
                    />
                  )}
                </label>
              );
            })}
      </div>

        </>
      ) : null}

      {area === "sicherung" ? (
      <div className="mt-8 text-sm">
        <p className="max-w-2xl leading-relaxed text-muted-foreground">
          Änderungen werden automatisch gespeichert. Die automatischen Stände bleiben drei Tage erhalten. JSON exportieren, falls der Server nichts dauerhaft speichern kann. Import lädt die Datei, Speichern schreibt sie.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              const blob = new Blob([JSON.stringify(overrides, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const anchor = document.createElement("a");
              anchor.href = url;
              anchor.download = "bildungsdoc-overrides.json";
              anchor.click();
              URL.revokeObjectURL(url);
              setStatus("JSON ist heruntergeladen. Das ist die Sicherung, wenn der Server nichts dauerhaft speichern kann.");
            }}
            className="rounded-full border border-border px-4 py-2"
          >
            JSON exportieren
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2"
          >
            <Upload className="h-3.5 w-3.5" />
            JSON importieren
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => void importJson(event.target.files?.[0])}
          />
          <button type="button" onClick={() => void resetAll()} className="rounded-full border border-border px-4 py-2">
            Alle Textänderungen zurücksetzen
          </button>
          <button
            type="button"
            disabled={!dirty}
            onClick={() => {
              cms?.discard();
              setStatus("Ungespeicherte Änderungen verworfen.");
            }}
            className="rounded-full border border-border px-4 py-2 disabled:opacity-50"
          >
            Ungespeichertes zurücknehmen
          </button>
          <button
            type="button"
            onClick={() => {
              if (!window.confirm("Die letzte Speicherung wiederherstellen? Der aktuelle gespeicherte Stand wird zur vorherigen Version.")) return;
              setStatus("Wiederherstellen …");
              void fetch("/api/admin/revision", {
                method: "PUT",
                credentials: "same-origin",
                headers: adminHeaders(),
                body: JSON.stringify({ restore: true }),
              })
                .then((response) => response.json())
                .then((data: { ok?: boolean; error?: string; overrides?: CmsOverrides }) => {
                  if (!data.ok || !data.overrides) {
                    setStatus(data.error || "Wiederherstellen fehlgeschlagen.");
                    return;
                  }
                  cms?.replaceOverrides(data.overrides);
                  setStatus("Letzte Speicherung ist wiederhergestellt.");
                  window.location.reload();
                })
                .catch(() => setStatus("Wiederherstellen fehlgeschlagen."));
            }}
            className="rounded-full border border-border px-4 py-2"
          >
            Letzte Speicherung wiederherstellen
          </button>
        </div>
        <p className="mt-3 text-muted-foreground">Vorherige Speicherung: {revisionLabel || "wird geladen …"}</p>
        <div className="mt-6">
          <p className="font-medium">Automatisch gespeichert, drei Tage</p>
          {autosaveItems.length === 0 ? (
            <p className="mt-2 text-muted-foreground">Noch keine automatische Speicherung in den letzten drei Tagen.</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {autosaveItems.slice(0, 24).map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border px-3 py-2">
                  <span>
                    {item.label} · {item.savedAt ? new Date(item.savedAt).toLocaleString("de-DE") : "ohne Zeit"}
                  </span>
                  <button
                    type="button"
                    className="rounded-full border border-border px-3 py-1"
                    onClick={() => {
                      if (!window.confirm("Diesen automatisch gespeicherten Stand laden? Speichern veröffentlicht ihn danach.")) return;
                      setStatus("Automatischer Stand wird geladen …");
                      void fetch("/api/admin/autosave", {
                        method: "PUT",
                        credentials: "same-origin",
                        headers: adminHeaders(),
                        body: JSON.stringify({ restoreId: item.id }),
                      })
                        .then((response) => response.json())
                        .then((data: { ok?: boolean; error?: string; draft?: CmsOverrides }) => {
                          if (!data.ok || !data.draft) {
                            setStatus(data.error || "Wiederherstellen fehlgeschlagen.");
                            return;
                          }
                          cms?.replaceOverrides(normalizeOverrides(data.draft));
                          setStatus("Automatisch gespeicherter Stand ist geladen. Speichern veröffentlicht ihn.");
                        })
                        .catch(() => setStatus("Wiederherstellen fehlgeschlagen."));
                    }}
                  >
                    Laden
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      ) : null}

      <AdminFeatureNotice open={featureOpen} onClose={closeFeatureNotice} />
      <AdminTutorial open={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </main>
  );
}
