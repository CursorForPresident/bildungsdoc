"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { emptySitePage, isValidPageSlug, slugifyPageTitle } from "@/lib/cms/site-pages";
import { blocksForTemplate, PAGE_TEMPLATES } from "@/lib/cms/templates";

export function NewPageFlow({
  compact = false,
  onDone,
}: {
  compact?: boolean;
  onDone?: () => void;
}) {
  const cms = useCmsOptional();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [template, setTemplate] = useState("blank");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const slugHint = useMemo(() => {
    const nextSlug = (slug || slugifyPageTitle(title)).trim().toLowerCase();
    if (!title.trim() && !slug.trim()) return "";
    if (!isValidPageSlug(nextSlug)) return "Die Adresse darf nur Kleinbuchstaben, Zahlen und Bindestriche haben.";
    if (cms?.sitePages.some((page) => page.slug === nextSlug)) return "Diese Adresse gibt es schon.";
    return `Adresse wird /${nextSlug} · bleibt Entwurf bis zur Veröffentlichung`;
  }, [cms?.sitePages, slug, title]);

  async function createPage() {
    const nextSlug = (slug || slugifyPageTitle(title)).trim().toLowerCase();
    if (!title.trim()) {
      setError("Bitte einen Titel eintragen.");
      return;
    }
    if (!isValidPageSlug(nextSlug)) {
      setError("Die Adresse ist ungültig oder schon als Seite vorhanden.");
      return;
    }
    if (cms?.sitePages.some((page) => page.slug === nextSlug)) {
      setError("Diese Adresse gibt es schon.");
      return;
    }
    if (!cms) {
      setError("Admin-Sitzung fehlt.");
      return;
    }
    const page = emptySitePage(nextSlug, title, template);
    const nextPages = [page, ...cms.sitePages];
    const nextBlocks = blocksForTemplate(template);
    const nextOverrides = {
      ...cms.overrides,
      sitePages: nextPages,
      pages: { ...cms.overrides.pages, [nextSlug]: nextBlocks },
    };
    cms.setSitePages(nextPages);
    cms.setPageBlocks(nextSlug, nextBlocks);
    setBusy(true);
    setError("");
    const result = await cms.save(nextOverrides);
    setBusy(false);
    if (!result.ok) {
      setError(result.error || "Speichern fehlgeschlagen. Seite bleibt ungespeichert.");
      return;
    }
    cms.setToast("Seite als Entwurf angelegt.");
    onDone?.();
    cms.startWebsiteEdit(`/${nextSlug}`);
    router.push(`/${nextSlug}`);
  }

  return (
    <div className={`grid min-w-0 max-w-full gap-3 ${compact ? "" : "rounded-3xl border border-border p-4"}`}>
      <p className="text-sm font-medium">Neue Seite</p>
      <p className="text-sm text-muted-foreground">Titel und Adresse festlegen, danach wie in Word Abschnitte, Überschriften, Listen und Bilder ergänzen.</p>
      <label className="grid min-w-0 gap-1 text-sm">
        Titel
        <input
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setSlug(slugifyPageTitle(event.target.value));
          }}
          className="min-h-11 w-full min-w-0 rounded-2xl border border-border px-3 text-sm"
        />
      </label>
      <label className="grid min-w-0 gap-1 text-sm">
        Adresse
        <input value={slug} onChange={(event) => setSlug(event.target.value)} className="min-h-11 w-full min-w-0 rounded-2xl border border-border px-3 text-sm" />
      </label>
      {slugHint ? <p className="text-sm text-muted-foreground">{slugHint}</p> : null}
      <label className="grid min-w-0 gap-1 text-sm">
        Vorlage
        <select value={template} onChange={(event) => setTemplate(event.target.value)} className="min-h-11 w-full min-w-0 max-w-full rounded-2xl border border-border px-3 text-sm">
          {PAGE_TEMPLATES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label} – {item.hint}
            </option>
          ))}
        </select>
      </label>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button
        type="button"
        disabled={busy}
        className="inline-flex min-h-11 items-center justify-center rounded-full border border-primary bg-primary px-4 text-sm text-white disabled:opacity-50"
        onClick={() => void createPage()}
      >
        {busy ? "Seite wird angelegt …" : "Seite anlegen und schreiben"}
      </button>
    </div>
  );
}
