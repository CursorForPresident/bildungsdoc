"use client";

import { useEffect, useMemo, useState } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { adminHeaders } from "@/lib/cms/client";
import { COMMENT_JUMP_KEY, commentsToMarkdown, type VisualComment } from "@/lib/cms/comments";

type Filter = "open" | "done" | "all";

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function CommentsAdmin() {
  const cms = useCmsOptional();
  const [items, setItems] = useState<VisualComment[]>([]);
  const [filter, setFilter] = useState<Filter>("open");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/admin/comments?t=${Date.now()}`, { credentials: "same-origin", cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { items?: VisualComment[] } | null) => {
        if (cancelled || !data) return;
        setItems(Array.isArray(data.items) ? data.items : []);
      })
      .catch(() => {
        if (!cancelled) setStatus("Kommentare konnten nicht geladen werden.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleItems = useMemo(() => {
    if (filter === "open") return items.filter((item) => !item.resolved);
    if (filter === "done") return items.filter((item) => item.resolved);
    return items;
  }, [filter, items]);

  async function toggleResolved(item: VisualComment, resolved: boolean) {
    const response = await fetch("/api/admin/comments", {
      method: "PATCH",
      credentials: "same-origin",
      headers: adminHeaders(),
      body: JSON.stringify({ id: item.id, resolved }),
    });
    const data = (await response.json().catch(() => ({}))) as { items?: VisualComment[]; error?: string };
    if (response.ok && Array.isArray(data.items)) {
      setItems(data.items);
      setStatus("");
      return;
    }
    setStatus(data.error || "Kommentar konnte nicht gespeichert werden.");
  }

  async function exportComments(kind: "md" | "json", scope: "open" | "all") {
    const list = scope === "open" ? items.filter((item) => !item.resolved) : items;
    if (kind === "json") {
      const payload = JSON.stringify({ exportedAt: new Date().toISOString(), scope, items: list }, null, 2);
      try {
        await navigator.clipboard.writeText(payload);
      } catch {
        // ignore
      }
      downloadFile(`kommentare-${scope}.json`, payload, "application/json");
      return;
    }
    const markdown = commentsToMarkdown(items, scope);
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      // ignore
    }
    downloadFile(`kommentar-prompt-${scope}.md`, markdown, "text/markdown;charset=utf-8");
  }

  function jumpTo(item: VisualComment) {
    try {
      sessionStorage.setItem(
        COMMENT_JUMP_KEY,
        JSON.stringify({ id: item.id, route: item.route, elementPath: item.elementPath, box: item.box }),
      );
    } catch {
      // ignore
    }
    cms?.setCommentMode(true);
    cms?.setCommentsOpen(true);
    cms?.startWebsiteEdit(item.route || "/");
  }

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-medium tracking-[-0.03em]">Kommentare</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.filter((item) => !item.resolved).length} offen · {items.length} gesamt
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["open", "Offen"],
              ["done", "Erledigt"],
              ["all", "Alle"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`rounded-full border px-3 py-1.5 text-sm ${filter === id ? "border-primary bg-primary text-white" : "border-border"}`}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {status ? (
        <p className="mt-4 rounded-2xl border border-border bg-secondary px-4 py-3 text-sm" role="status">
          {status}
        </p>
      ) : null}
      <div className="mt-4 grid gap-3">
        {visibleItems.length === 0 ? <p className="text-sm text-muted-foreground">Keine Kommentare.</p> : null}
        {visibleItems.map((item) => (
          <article key={item.id} className="rounded-2xl border border-border p-3">
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={item.resolved}
                onChange={(event) => void toggleResolved(item, event.target.checked)}
              />
              <span className={item.resolved ? "text-muted-foreground line-through" : ""}>{item.text}</span>
            </label>
            <p className="mt-1 text-xs text-muted-foreground">
              {item.route}
              {item.elementPath ? ` · ${item.elementPath}` : ""}
            </p>
            {item.selectedText ? <p className="mt-1 text-xs text-muted-foreground">{item.selectedText}</p> : null}
            <button
              type="button"
              className="mt-2 rounded-full border border-border px-3 py-1 text-xs"
              onClick={() => jumpTo(item)}
            >
              Auf der Seite zeigen
            </button>
          </article>
        ))}
      </div>
      <div className="mt-4 grid max-w-xl grid-cols-2 gap-2">
        <button type="button" className="min-h-11 rounded-full border border-border px-3 py-2 text-sm" onClick={() => void exportComments("md", "open")}>
          Prompt offen
        </button>
        <button type="button" className="min-h-11 rounded-full border border-border px-3 py-2 text-sm" onClick={() => void exportComments("md", "all")}>
          Prompt alle
        </button>
        <button type="button" className="min-h-11 rounded-full border border-border px-3 py-2 text-sm" onClick={() => void exportComments("json", "open")}>
          Rohdaten offen
        </button>
        <button type="button" className="min-h-11 rounded-full border border-border px-3 py-2 text-sm" onClick={() => void exportComments("json", "all")}>
          Rohdaten alle
        </button>
      </div>
    </section>
  );
}
