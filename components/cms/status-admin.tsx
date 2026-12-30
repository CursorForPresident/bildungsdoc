"use client";

import { useEffect, useState } from "react";

type Status = {
  ok?: boolean;
  error?: string;
  store?: string;
  updatedAt?: string | null;
  draftUpdatedAt?: string | null;
  texts?: number;
  images?: number;
  styles?: number;
  pages?: number;
  sitePages?: number;
  inbox?: number;
  mail?: boolean;
  inboxPrivate?: boolean;
};

export function StatusAdmin() {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    void fetch("/api/admin/status", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((data: Status) => setStatus(data))
      .catch(() => setStatus({ ok: false, error: "Status nicht erreichbar." }));
  }, []);

  if (!status) return <p className="mt-8 text-sm text-muted-foreground">Status wird geladen …</p>;
  if (!status.ok) return <p className="mt-8 text-sm">{status.error || "Status nicht verfügbar."}</p>;

  const store = status.store === "blob" ? "Dauerhafter Speicher auf Vercel" : "Lokale Datei";
  const saved = status.updatedAt ? new Date(status.updatedAt).toLocaleString("de-DE") : "Noch keine Speicherung";
  const autosaved = status.draftUpdatedAt ? new Date(status.draftUpdatedAt).toLocaleString("de-DE") : "Kein neuer automatischer Stand";

  return (
    <dl className="mt-8 grid gap-3 sm:grid-cols-2">
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Speicher</dt>
        <dd className="mt-2 text-sm">{store}</dd>
      </div>
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Letzte Speicherung</dt>
        <dd className="mt-2 text-sm">{saved}</dd>
      </div>
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Automatisch gespeichert</dt>
        <dd className="mt-2 text-sm">{autosaved}</dd>
      </div>
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Geänderte Texte</dt>
        <dd className="mt-2 text-sm">{status.texts ?? 0}</dd>
      </div>
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Geänderte Bilder</dt>
        <dd className="mt-2 text-sm">{status.images ?? 0}</dd>
      </div>
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Seiten mit Extra-Abschnitten</dt>
        <dd className="mt-2 text-sm">{status.pages ?? 0}</dd>
      </div>
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Eigene Seiten</dt>
        <dd className="mt-2 text-sm">{status.sitePages ?? 0}</dd>
      </div>
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Kontaktanfragen</dt>
        <dd className="mt-2 text-sm">{status.inbox ?? 0}</dd>
      </div>
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Büro-E-Mail</dt>
        <dd className="mt-2 text-sm">{status.mail ? "Mail-Dienst ist verbunden" : "Kein Mail-Dienst. Anfragen liegen unter Anfragen."}</dd>
      </div>
      <div className="rounded-3xl border border-border p-4">
        <dt className="text-xs tracking-[0.12em] text-muted-foreground">Anfragen-Speicher</dt>
        <dd className="mt-2 text-sm">{status.inboxPrivate ? "Geschützt, nur nach Admin-Login lesbar" : "Prüfung nötig"}</dd>
      </div>
    </dl>
  );
}
