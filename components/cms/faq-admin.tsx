"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminHeaders } from "@/lib/cms/client";
import { faqCategories, type FaqCategoryId, type PublicFaq } from "@/lib/faq-categories";

export function FaqAdmin() {
  const [faqs, setFaqs] = useState<PublicFaq[]>([]);
  const [category, setCategory] = useState<FaqCategoryId>("allgemein");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch("/api/admin/faqs", { credentials: "same-origin", cache: "no-store" })
      .then((response) => response.json())
      .then((data: { faqs?: PublicFaq[] }) => setFaqs(data.faqs ?? []))
      .catch(() => setStatus("Fragen konnten nicht geladen werden."))
      .finally(() => setLoading(false));
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setStatus("Speichern …");
    try {
      const response = await fetch("/api/admin/faqs", {
        method: "POST",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify({ category, question, answer }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; faqs?: PublicFaq[] };
      if (!data.ok) {
        setStatus(data.error || "Speichern fehlgeschlagen.");
        return;
      }
      setFaqs(data.faqs ?? []);
      setQuestion("");
      setAnswer("");
      setStatus("Frage ist gespeichert und auf der FAQ-Seite sichtbar.");
    } catch {
      setStatus("Speichern fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(payload: { deleteId?: string; hidePraxisId?: string; hideQuestionId?: string }) {
    setBusy(true);
    setStatus("Löschen …");
    try {
      const response = await fetch("/api/admin/faqs", {
        method: "POST",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; faqs?: PublicFaq[] };
      if (!data.ok) {
        setStatus(data.error || "Löschen fehlgeschlagen.");
        return;
      }
      setFaqs(data.faqs ?? []);
      setStatus("Frage ist gelöscht.");
    } catch {
      setStatus("Löschen fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  const extras = faqs.filter((item) => item.source === "ergaenzung");

  return (
    <section className="mt-8 grid gap-8">
      <form onSubmit={onSubmit} className="grid max-w-2xl gap-4">
        <h2 className="font-display text-3xl font-medium tracking-[-0.03em]">Frage hinzufügen</h2>
        {loading ? <p className="text-sm text-muted-foreground">Fragen werden geladen …</p> : null}
        <label className="grid gap-2 text-sm">
          Kategorie
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as FaqCategoryId)}
            className="min-h-11 rounded-2xl border border-border bg-secondary px-3"
          >
            {faqCategories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2 text-sm">
          Frage
          <input value={question} onChange={(event) => setQuestion(event.target.value)} required minLength={8} maxLength={240} className="min-h-11 rounded-2xl border border-border px-3" />
        </label>
        <label className="grid gap-2 text-sm">
          Antwort
          <textarea value={answer} onChange={(event) => setAnswer(event.target.value)} required minLength={8} maxLength={4000} rows={5} className="rounded-2xl border border-border px-3 py-2" />
        </label>
        <button type="submit" disabled={busy} className="min-h-11 rounded-full bg-primary px-5 text-sm text-white disabled:opacity-50">
          Frage speichern
        </button>
        {status ? <p className="text-sm">{status}</p> : null}
      </form>
      <div>
        <h3 className="text-lg font-medium">Redaktionelle Fragen</h3>
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {faqs.filter((item) => item.source === "redaktion").map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <p className="max-w-xl text-sm">{item.question}</p>
              <div className="flex flex-wrap gap-2">
                {item.praxis ? (
                  <button type="button" className="min-h-11 rounded-full border border-border px-4 text-sm" onClick={() => void remove({ hidePraxisId: item.id })}>
                    Praxis löschen
                  </button>
                ) : null}
                <button type="button" className="min-h-11 rounded-full border border-border px-4 text-sm" onClick={() => void remove({ hideQuestionId: item.id })}>
                  Frage löschen
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3 className="text-lg font-medium">Ergänzte Fragen</h3>
        {extras.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Noch keine Fragen hinterlegt.</p> : null}
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {extras.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <p className="max-w-xl text-sm">
                <span className="text-muted-foreground">{faqCategories.find((entry) => entry.id === item.category)?.label}. </span>
                {item.question}
              </p>
              <button type="button" className="min-h-11 rounded-full border border-border px-4 text-sm" onClick={() => void remove({ deleteId: item.id })}>
                Löschen
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
