"use client";

import { useEffect, useState } from "react";

type Inquiry = {
  id: string;
  createdAt: string;
  name: string;
  place: string;
  email: string;
  phone: string;
  mode: string;
  topic: string;
  message: string;
};

export function InboxAdmin() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [status, setStatus] = useState("Anfragen werden geladen …");
  const [query, setQuery] = useState("");

  useEffect(() => {
    void fetch("/api/admin/inbox", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((data: { ok?: boolean; items?: Inquiry[]; error?: string }) => {
        if (!data.ok) {
          setStatus(data.error || "Anfragen konnten nicht geladen werden.");
          return;
        }
        setItems(data.items ?? []);
        setStatus(data.items?.length ? "" : "Noch keine Kontaktanfragen.");
      })
      .catch(() => setStatus("Anfragen konnten nicht geladen werden."));
  }, []);

  return (
    <section className="mt-8">
      <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Kontaktanfragen</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Neue Formulare landen hier. Wenn ein Mail-Dienst verbunden ist, geht zusätzlich eine E-Mail an das Büro.
      </p>
      {status ? <p className="mt-4 text-sm">{status}</p> : null}
      <label className="mt-4 grid max-w-xl gap-2 text-sm">
        Anfragen durchsuchen
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Name, Ort, Thema oder Text"
          className="min-h-11 rounded-2xl border border-border px-3"
        />
      </label>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {items
          .filter((item) => {
            const needle = query.trim().toLowerCase();
            if (!needle) return true;
            return `${item.name} ${item.place} ${item.email} ${item.topic} ${item.message}`.toLowerCase().includes(needle);
          })
          .map((item) => (
          <li key={item.id} className="py-4">
            <p className="text-sm font-medium">
              {item.name} · {item.topic} · {item.mode}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {new Date(item.createdAt).toLocaleString("de-DE")} · {item.place} · {item.phone} · {item.email}
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed">{item.message}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
