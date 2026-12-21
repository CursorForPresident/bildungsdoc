"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CircleHelp, LogOut, Pencil, Save, Search, Upload } from "lucide-react";
import { AdminTutorial } from "@/components/cms/admin-tutorial";
import { BlogAdmin } from "@/components/cms/blog-admin";
import { BlocksAdmin } from "@/components/cms/blocks-admin";
import { FaqAdmin } from "@/components/cms/faq-admin";
import { PagesAdmin } from "@/components/cms/pages-admin";
import { InboxAdmin } from "@/components/cms/inbox-admin";
import { MediaAdmin } from "@/components/cms/media-admin";
import { StatusAdmin } from "@/components/cms/status-admin";
import { useCmsOptional } from "@/components/cms/content-provider";
import { ADMIN_KEY_LENGTH, ADMIN_RATE_MS } from "@/lib/cms/constants";
import { adminHeaders } from "@/lib/cms/client";
import { buildTextCatalog, defaultTextValue } from "@/lib/cms/catalog";
import { emptyOverrides, normalizeOverrides, type CmsOverrides } from "@/lib/cms/overrides";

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
  const [area, setArea] = useState<"seite" | "eigene" | "bloecke" | "blog" | "faq" | "anfragen" | "medien" | "sicherung" | "status">("seite");
  const [overrides, setOverrides] = useState<CmsOverrides>(emptyOverrides());
  const [saved, setSaved] = useState<CmsOverrides>(emptyOverrides());
  const importRef = useRef<HTMLInputElement>(null);

  const texts = useMemo(() => buildTextCatalog(), []);
  const groups = useMemo(() => [...new Set(texts.map((item) => item.group))], [texts]);

  const dirty = JSON.stringify(overrides) !== JSON.stringify(saved);

  useEffect(() => {
    void (async () => {
      try {
        const [sessionRes, contentRes] = await Promise.all([
          fetch("/api/admin/session", { credentials: "same-origin", cache: "no-store" }),
          fetch("/api/admin/content", { credentials: "same-origin", cache: "no-store" }),
        ]);
        const session = (await sessionRes.json().catch(() => ({}))) as {
          ok?: boolean;
          configured?: boolean;
          error?: string;
        };
        const content = (await contentRes.json().catch(() => ({}))) as { overrides?: CmsOverrides };
        setAuthed(Boolean(session.ok));
        setConfigured(session.configured !== false);
        setConfigError(session.error || "");
        const next = normalizeOverrides(content.overrides);
        setOverrides(next);
        setSaved(next);
        if (session.ok) {
          sessionStorage.setItem("bd_cms_edit", "1");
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
      try {
        sessionStorage.setItem("bd_cms_edit", "1");
      } catch {
        // ignore
      }
      void cms?.refresh();
    } catch {
      setError("Netzwerkfehler beim Login.");
      setWaitMs(ADMIN_RATE_MS);
    }
  }

  async function save() {
    setStatus("Speichern …");
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify(overrides),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        overrides?: CmsOverrides;
      };
      if (data.overrides) {
        const next = normalizeOverrides(data.overrides);
        setOverrides(next);
        setSaved(next);
      }
      setStatus(data.ok ? "Gespeichert." : data.error || "Speichern fehlgeschlagen.");
    } catch {
      setStatus("Netzwerkfehler beim Speichern.");
    }
  }

  async function importJson(file: File | undefined) {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as CmsOverrides;
      setOverrides(normalizeOverrides(parsed));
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
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify(empty),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (data.ok) setSaved(empty);
      setStatus(data.ok ? "Zurückgesetzt." : data.error || "Zurücksetzen fehlgeschlagen.");
    } catch {
      setStatus("Netzwerkfehler.");
    }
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
          <p className="mt-2 text-sm text-muted-foreground">24-stelliger Key</p>
          {!configured ? (
            <p className="mt-4 text-sm text-red-600">{configError || "Nicht konfiguriert."}</p>
          ) : null}
          <input
            type="password"
            autoComplete="off"
            spellCheck={false}
            maxLength={ADMIN_KEY_LENGTH}
            value={key}
            onChange={(event) => setKey(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && key.length === ADMIN_KEY_LENGTH && waitMs <= 0 && configured) {
                void login();
              }
            }}
            className="mt-5 min-h-12 w-full rounded-2xl border border-border bg-secondary px-4 font-mono text-sm tracking-widest"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            {key.length}/{ADMIN_KEY_LENGTH}
            {waitMs > 0 ? ` · ${(waitMs / 1000).toFixed(1)}s` : ""}
          </p>
          {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
          <button
            type="button"
            disabled={!configured || key.length !== ADMIN_KEY_LENGTH || waitMs > 0}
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
            {dirty ? "Ungespeicherte Änderungen" : "Alles gespeichert"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            data-tutorial="edit-site"
            onClick={() => cms?.startWebsiteEdit()}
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

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Admin-Bereiche">
        {(
          [
            ["seite", "Seiten"],
            ["eigene", "Neue Seiten"],
            ["bloecke", "Blöcke"],
            ["blog", "Blog"],
            ["faq", "FAQ"],
            ["anfragen", "Anfragen"],
            ["medien", "Medien"],
            ["sicherung", "Sicherung"],
            ["status", "Status"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={area === id}
            onClick={() => setArea(id)}
            className={`rounded-full border px-4 py-2 text-sm ${area === id ? "border-primary bg-primary text-white" : "border-border"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {area === "medien" ? <MediaAdmin /> : null}
      {area === "status" ? <StatusAdmin /> : null}

      {area === "eigene" ? <PagesAdmin overrides={overrides} onChange={setOverrides} /> : null}
      {area === "bloecke" ? <BlocksAdmin overrides={overrides} onChange={setOverrides} /> : null}
      {area === "faq" ? <FaqAdmin /> : null}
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
                  <span className="text-sm font-medium">{item.label}</span>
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
          JSON exportieren, falls der Server nichts dauerhaft speichern kann. Import lädt die Datei, Speichern schreibt sie.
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
              setOverrides(saved);
              setStatus("Ungespeicherte Änderungen verworfen.");
            }}
            className="rounded-full border border-border px-4 py-2 disabled:opacity-50"
          >
            Ungespeichertes zurücknehmen
          </button>
        </div>
      </div>
      ) : null}

      <AdminTutorial open={tutorialOpen} onClose={() => setTutorialOpen(false)} />
    </main>
  );
}
