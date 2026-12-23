"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { adminHeaders } from "@/lib/cms/client";
import { faqCategories, type FaqCategoryId, type PublicFaq } from "@/lib/faq-categories";
import { newStudioId, trashExpiry } from "@/lib/cms/studio";

type DeletedFaq = {
  id: string;
  category: string;
  question: string;
  answer: string;
  source: "redaktion" | "ergaenzung";
  hidePart?: "question" | "praxis";
};

export function FaqAdmin() {
  const cms = useCmsOptional();
  const [faqs, setFaqs] = useState<PublicFaq[]>([]);
  const [category, setCategory] = useState<FaqCategoryId>("allgemein");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [editId, setEditId] = useState("");
  const [editCategory, setEditCategory] = useState<FaqCategoryId>("allgemein");
  const [editQuestion, setEditQuestion] = useState("");
  const [editAnswer, setEditAnswer] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkCategory, setBulkCategory] = useState<FaqCategoryId>("allgemein");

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

  async function saveEdit(event: FormEvent) {
    event.preventDefault();
    if (!editId) return;
    setBusy(true);
    setStatus("Änderung speichern …");
    try {
      const response = await fetch("/api/admin/faqs", {
        method: "POST",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify({
          updateId: editId,
          category: editCategory,
          question: editQuestion,
          answer: editAnswer,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; faqs?: PublicFaq[] };
      if (!data.ok) {
        setStatus(data.error || "Änderung fehlgeschlagen.");
        return;
      }
      setFaqs(data.faqs ?? []);
      setEditId("");
      setStatus("Frage ist geändert.");
    } catch {
      setStatus("Änderung fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(payload: { deleteId?: string; hidePraxisId?: string; hideQuestionId?: string }) {
    if (!window.confirm("Diese Frage löschen? Sie landet im Papierkorb und lässt sich wiederherstellen.")) return;
    setBusy(true);
    setStatus("Löschen …");
    try {
      const response = await fetch("/api/admin/faqs", {
        method: "POST",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        faqs?: PublicFaq[];
        deleted?: DeletedFaq | null;
      };
      if (!data.ok) {
        setStatus(data.error || "Löschen fehlgeschlagen.");
        return;
      }
      setFaqs(data.faqs ?? []);
      if (data.deleted && cms) {
        const now = new Date();
        cms.setStudio((studio) => ({
          ...studio,
          trash: [
            {
              id: newStudioId(),
              kind: "faq" as const,
              deletedAt: now.toISOString(),
              expiresAt: trashExpiry(now),
              pageId: data.deleted?.id || "faq",
              title: data.deleted?.question || "FAQ",
              faq: data.deleted ?? undefined,
            },
            ...studio.trash,
          ],
        }));
        cms.setToast("Frage gelöscht. Speichern legt sie in den Papierkorb.");
      }
      setStatus("Frage ist gelöscht.");
    } catch {
      setStatus("Löschen fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  function toggleSelected(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  }

  async function bulkDelete() {
    if (selectedIds.length < 2) return;
    if (!window.confirm(`${selectedIds.length} Fragen löschen? Sie landen im Papierkorb und lassen sich wiederherstellen.`)) return;
    setBusy(true);
    setStatus("Auswahl löschen …");
    try {
      for (const id of selectedIds) {
        const item = faqs.find((entry) => entry.id === id);
        if (!item) continue;
        const payload = item.source === "ergaenzung" ? { deleteId: id } : { hideQuestionId: id };
        const response = await fetch("/api/admin/faqs", {
          method: "POST",
          credentials: "same-origin",
          headers: adminHeaders(),
          body: JSON.stringify(payload),
        });
        const data = (await response.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          faqs?: PublicFaq[];
          deleted?: DeletedFaq | null;
        };
        if (!data.ok) {
          setStatus(data.error || "Löschen fehlgeschlagen.");
          return;
        }
        setFaqs(data.faqs ?? []);
        if (data.deleted && cms) {
          const now = new Date();
          cms.setStudio((studio) => ({
            ...studio,
            trash: [
              {
                id: newStudioId(),
                kind: "faq" as const,
                deletedAt: now.toISOString(),
                expiresAt: trashExpiry(now),
                pageId: data.deleted?.id || "faq",
                title: data.deleted?.question || "FAQ",
                faq: data.deleted ?? undefined,
              },
              ...studio.trash,
            ],
          }));
        }
      }
      setSelectedIds([]);
      cms?.setToast("Fragen gelöscht. Speichern legt sie in den Papierkorb.");
      setStatus("Auswahl ist gelöscht.");
    } catch {
      setStatus("Löschen fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  async function bulkMove() {
    const extras = selectedIds
      .map((id) => faqs.find((item) => item.id === id))
      .filter((item): item is PublicFaq => Boolean(item && item.source === "ergaenzung"));
    if (extras.length === 0) {
      setStatus("Nur ergänzte Fragen lassen sich in eine andere Kategorie verschieben.");
      return;
    }
    setBusy(true);
    setStatus("Auswahl verschieben …");
    try {
      for (const item of extras) {
        const response = await fetch("/api/admin/faqs", {
          method: "POST",
          credentials: "same-origin",
          headers: adminHeaders(),
          body: JSON.stringify({
            updateId: item.id,
            category: bulkCategory,
            question: item.question,
            answer: item.answer,
          }),
        });
        const data = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; faqs?: PublicFaq[] };
        if (!data.ok) {
          setStatus(data.error || "Verschieben fehlgeschlagen.");
          return;
        }
        setFaqs(data.faqs ?? []);
      }
      setSelectedIds([]);
      setStatus("Auswahl ist verschoben.");
    } catch {
      setStatus("Verschieben fehlgeschlagen.");
    } finally {
      setBusy(false);
    }
  }

  const needle = query.trim().toLowerCase();
  const extras = faqs.filter((item) => item.source === "ergaenzung");
  const editorial = useMemo(
    () =>
      faqs.filter((item) => {
        if (item.source !== "redaktion") return false;
        if (!needle) return true;
        return `${item.question} ${item.answer}`.toLowerCase().includes(needle);
      }),
    [faqs, needle],
  );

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
      <label className="grid max-w-xl gap-2 text-sm">
        Fragen durchsuchen
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Frage oder Antwort"
          className="min-h-11 rounded-2xl border border-border px-3"
        />
      </label>
      {selectedIds.length > 1 ? (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <p>{selectedIds.length} Fragen ausgewählt</p>
          <select
            value={bulkCategory}
            onChange={(event) => setBulkCategory(event.target.value as FaqCategoryId)}
            className="min-h-11 rounded-full border border-border bg-white px-3"
          >
            {faqCategories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <button type="button" disabled={busy} className="min-h-11 rounded-full border border-border px-4" onClick={() => void bulkMove()}>
            Kategorie setzen
          </button>
          <button type="button" disabled={busy} className="min-h-11 rounded-full border border-border px-4" onClick={() => void bulkDelete()}>
            Auswahl löschen
          </button>
        </div>
      ) : null}
      <div>
        <h3 className="text-lg font-medium">Redaktionelle Fragen</h3>
        <ul className="mt-3 max-h-[28rem] divide-y divide-border overflow-y-auto border-y border-border">
          {editorial.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <label className="flex max-w-xl items-start gap-2 text-sm">
                <input type="checkbox" className="mt-1" checked={selectedIds.includes(item.id)} onChange={() => toggleSelected(item.id)} />
                <span>{item.question}</span>
              </label>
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
          {extras
            .filter((item) => !needle || `${item.question} ${item.answer}`.toLowerCase().includes(needle))
            .map((item) => (
              <li key={item.id} className="grid gap-3 py-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex max-w-xl items-start gap-2 text-sm">
                    <input type="checkbox" className="mt-1" checked={selectedIds.includes(item.id)} onChange={() => toggleSelected(item.id)} />
                    <span>
                      <span className="text-muted-foreground">{faqCategories.find((entry) => entry.id === item.category)?.label}. </span>
                      {item.question}
                    </span>
                  </label>
                  <span className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="min-h-11 rounded-full border border-border px-4 text-sm"
                      onClick={() => {
                        setEditId(item.id);
                        setEditCategory(item.category);
                        setEditQuestion(item.question);
                        setEditAnswer(item.answer);
                      }}
                    >
                      Bearbeiten
                    </button>
                    <button type="button" className="min-h-11 rounded-full border border-border px-4 text-sm" onClick={() => void remove({ deleteId: item.id })}>
                      Löschen
                    </button>
                  </span>
                </div>
                {editId === item.id ? (
                  <form onSubmit={saveEdit} className="grid gap-3 rounded-2xl border border-border p-3">
                    <select
                      value={editCategory}
                      onChange={(event) => setEditCategory(event.target.value as FaqCategoryId)}
                      className="min-h-11 rounded-2xl border border-border bg-secondary px-3 text-sm"
                    >
                      {faqCategories.map((entry) => (
                        <option key={entry.id} value={entry.id}>
                          {entry.label}
                        </option>
                      ))}
                    </select>
                    <input value={editQuestion} onChange={(event) => setEditQuestion(event.target.value)} required minLength={8} maxLength={240} className="min-h-11 rounded-2xl border border-border px-3 text-sm" />
                    <textarea value={editAnswer} onChange={(event) => setEditAnswer(event.target.value)} required minLength={8} maxLength={4000} rows={4} className="rounded-2xl border border-border px-3 py-2 text-sm" />
                    <div className="flex flex-wrap gap-2">
                      <button type="submit" disabled={busy} className="min-h-11 rounded-full bg-primary px-4 text-sm text-white disabled:opacity-50">
                        Änderung speichern
                      </button>
                      <button type="button" className="min-h-11 rounded-full border border-border px-4 text-sm" onClick={() => setEditId("")}>
                        Abbrechen
                      </button>
                    </div>
                  </form>
                ) : null}
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}
