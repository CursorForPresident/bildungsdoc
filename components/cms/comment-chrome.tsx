"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { adminHeaders } from "@/lib/cms/client";
import { commentsToMarkdown, type CommentBox, type VisualComment } from "@/lib/cms/comments";

const JUMP_KEY = "bd_comment_jump";

type Filter = "open" | "done" | "all";

type Draft = {
  elementPath: string;
  selectedText: string;
  box: CommentBox | null;
  clientX: number;
  clientY: number;
};

type Jump = {
  id: string;
  route: string;
  elementPath: string;
  box: CommentBox | null;
};

function cssEscape(value: string) {
  if (typeof CSS !== "undefined" && typeof CSS.escape === "function") return CSS.escape(value);
  return value.replace(/["\\]/g, "\\$&");
}

function isInvalidCommentTarget(path: string) {
  const value = path.trim().toLowerCase();
  return value === "html" || value === "body" || value === "html > body";
}

function isCommentUi(node: EventTarget | null) {
  if (!(node instanceof Element)) return false;
  return Boolean(node.closest("[data-comment-ui], div[data-admin-bar], [data-comment-chrome]"));
}

function elementFromPointSkipping(x: number, y: number) {
  const stack = document.elementsFromPoint(x, y);
  for (const node of stack) {
    if (!(node instanceof Element)) continue;
    if (isCommentUi(node)) continue;
    if (getComputedStyle(node).pointerEvents === "none") continue;
    return node;
  }
  return null;
}

function pageBox(rect: DOMRect): CommentBox {
  return {
    x: rect.left + window.scrollX,
    y: rect.top + window.scrollY,
    width: rect.width,
    height: rect.height,
  };
}

function elementPathFor(el: Element) {
  const keyed = el.closest("[data-cms-key]");
  if (keyed instanceof HTMLElement) {
    const key = keyed.getAttribute("data-cms-key");
    if (key) return `[data-cms-key="${cssEscape(key)}"]`;
  }
  if (el.id) return `#${cssEscape(el.id)}`;
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== document.body && parts.length < 8) {
    const tag = node.tagName.toLowerCase();
    const parentEl: Element | null = node.parentElement;
    if (!parentEl) {
      parts.unshift(tag);
      break;
    }
    const current: Element = node;
    const siblings = [...parentEl.children].filter((child) => child.tagName === current.tagName);
    const index = siblings.indexOf(current) + 1;
    parts.unshift(siblings.length > 1 ? `${tag}:nth-of-type(${index})` : tag);
    node = parentEl;
  }
  return parts.join(" > ");
}

function pickTarget(el: Element | null) {
  if (!el || isCommentUi(el)) return null;
  return (
    el.closest(
      "[data-cms-key], button, a, img, picture, video, h1, h2, h3, h4, h5, h6, p, li, figure, section, article, [role='button']",
    ) || el
  );
}

function selectedTextNow() {
  const text = window.getSelection()?.toString().trim() ?? "";
  return text.slice(0, 800);
}

function findJumpTarget(jump: Jump) {
  if (jump.elementPath) {
    try {
      const found = document.querySelector(jump.elementPath);
      if (found instanceof HTMLElement) return found;
    } catch {
      // invalid selector
    }
  }
  return null;
}

function downloadFile(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function CommentChrome() {
  const cms = useCmsOptional();
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [items, setItems] = useState<VisualComment[]>([]);
  const panelOpen = Boolean(cms?.commentsOpen);
  const [filter, setFilter] = useState<Filter>("open");
  const [hoverBox, setHoverBox] = useState<CommentBox | null>(null);
  const [dragBox, setDragBox] = useState<CommentBox | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftText, setDraftText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [highlight, setHighlight] = useState<CommentBox | null>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const dragging = useRef(false);
  const commentMode = Boolean(cms?.commentMode);

  useEffect(() => {
    if (!cms?.isAdmin) return;
    let cancelled = false;
    const load = () => {
      void fetch(`/api/admin/comments?t=${Date.now()}`, { credentials: "same-origin", cache: "no-store" })
        .then((response) => (response.ok ? response.json() : null))
        .then((data: { items?: VisualComment[] } | null) => {
          if (cancelled || !data) return;
          setItems(Array.isArray(data.items) ? data.items : []);
        })
        .catch(() => undefined);
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [cms?.isAdmin, panelOpen]);

  useEffect(() => {
    document.documentElement.dataset.commentMode = commentMode ? "true" : "false";
    document.documentElement.dataset.commentsOpen = panelOpen ? "true" : "false";
    return () => {
      document.documentElement.dataset.commentMode = "false";
      document.documentElement.dataset.commentsOpen = "false";
    };
  }, [commentMode, panelOpen]);

  const openCount = items.filter((item) => !item.resolved).length;
  const visibleItems = useMemo(() => {
    if (filter === "open") return items.filter((item) => !item.resolved);
    if (filter === "done") return items.filter((item) => item.resolved);
    return items;
  }, [filter, items]);

  const jumpTo = useCallback(
    (item: VisualComment) => {
      const jump: Jump = { id: item.id, route: item.route, elementPath: item.elementPath, box: item.box };
      if (item.route !== pathname) {
        try {
          sessionStorage.setItem(JUMP_KEY, JSON.stringify(jump));
        } catch {
          // ignore
        }
        router.push(item.route);
        return;
      }
      const target = findJumpTarget(jump);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        setHighlight(pageBox(target.getBoundingClientRect()));
      } else if (item.box) {
        window.scrollTo({ top: Math.max(0, item.box.y - 120), behavior: "smooth" });
        setHighlight(item.box);
      }
      window.setTimeout(() => setHighlight(null), 1800);
    },
    [pathname, router],
  );

  useEffect(() => {
    let raw = "";
    try {
      raw = sessionStorage.getItem(JUMP_KEY) || "";
    } catch {
      raw = "";
    }
    if (!raw) return;
    let jump: Jump | null = null;
    try {
      jump = JSON.parse(raw) as Jump;
    } catch {
      jump = null;
    }
    if (!jump || jump.route !== pathname) return;
    try {
      sessionStorage.removeItem(JUMP_KEY);
    } catch {
      // ignore
    }
    const timer = window.setTimeout(() => {
      const target = findJumpTarget(jump!);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        setHighlight(pageBox(target.getBoundingClientRect()));
      } else if (jump?.box) {
        window.scrollTo({ top: Math.max(0, jump.box.y - 120), behavior: "smooth" });
        setHighlight(jump.box);
      }
      window.setTimeout(() => setHighlight(null), 1800);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!commentMode) {
      dragStart.current = null;
      dragging.current = false;
      return;
    }

    const onMove = (event: PointerEvent) => {
      if (isCommentUi(event.target)) {
        if (!dragging.current) setHoverBox(null);
        return;
      }
      if (dragStart.current) {
        const dx = event.clientX - dragStart.current.x;
        const dy = event.clientY - dragStart.current.y;
        if (Math.hypot(dx, dy) > 6) dragging.current = true;
        if (dragging.current) {
          const x = Math.min(dragStart.current.x, event.clientX) + window.scrollX;
          const y = Math.min(dragStart.current.y, event.clientY) + window.scrollY;
          setDragBox({
            x,
            y,
            width: Math.abs(event.clientX - dragStart.current.x),
            height: Math.abs(event.clientY - dragStart.current.y),
          });
          setHoverBox(null);
          return;
        }
      }
      const target = pickTarget(elementFromPointSkipping(event.clientX, event.clientY));
      setHoverBox(target ? pageBox(target.getBoundingClientRect()) : null);
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || isCommentUi(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      dragStart.current = { x: event.clientX, y: event.clientY };
      dragging.current = false;
      setDraft(null);
    };

    const finishSelection = (event: PointerEvent) => {
      if (!dragStart.current) return;
      const start = dragStart.current;
      dragStart.current = null;
      const wasDrag = dragging.current;
      dragging.current = false;
      setDragBox(null);
      if (isCommentUi(event.target) && !wasDrag) return;

      if (wasDrag) {
        const box: CommentBox = {
          x: Math.min(start.x, event.clientX) + window.scrollX,
          y: Math.min(start.y, event.clientY) + window.scrollY,
          width: Math.abs(event.clientX - start.x),
          height: Math.abs(event.clientY - start.y),
        };
        if (box.width < 8 || box.height < 8) return;
        const mid = elementFromPointSkipping(start.x + (event.clientX - start.x) / 2, start.y + (event.clientY - start.y) / 2);
        const target = pickTarget(mid);
        setDraft({
          elementPath: target ? elementPathFor(target) : "",
          selectedText: selectedTextNow(),
          box,
          clientX: event.clientX,
          clientY: event.clientY,
        });
        setDraftText("");
        return;
      }

      const target = pickTarget(elementFromPointSkipping(event.clientX, event.clientY));
      if (!target) return;
      const rect = target.getBoundingClientRect();
      setDraft({
        elementPath: elementPathFor(target),
        selectedText: selectedTextNow() || (target.textContent || "").trim().slice(0, 240),
        box: pageBox(rect),
        clientX: event.clientX,
        clientY: event.clientY,
      });
      setDraftText("");
    };

    const block = (event: Event) => {
      if (isCommentUi(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
    };

    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", finishSelection, true);
    window.addEventListener("click", block, true);
    window.addEventListener("dblclick", block, true);
    window.addEventListener("contextmenu", block, true);
    return () => {
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", finishSelection, true);
      window.removeEventListener("click", block, true);
      window.removeEventListener("dblclick", block, true);
      window.removeEventListener("contextmenu", block, true);
    };
  }, [commentMode]);

  async function saveDraft() {
    if (!draft || !draftText.trim()) return;
    setBusy(true);
    setError("");
    const text = draftText.trim();
    const pendingId = `pending-${Date.now()}`;
    const payload = {
      text,
      route: pathname && pathname.startsWith("/") ? pathname : "/",
      elementPath: draft.elementPath,
      selectedText: draft.selectedText,
      box: draft.box,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    };
    const pending: VisualComment = {
      id: pendingId,
      text,
      route: payload.route,
      elementPath: payload.elementPath,
      selectedText: payload.selectedText,
      box: payload.box,
      viewport: payload.viewport,
      resolved: false,
      createdAt: new Date().toISOString(),
    };
    setItems((current) => [pending, ...current]);
    setDraft(null);
    setDraftText("");
    try {
      const response = await fetch("/api/admin/comments", {
        method: "POST",
        credentials: "same-origin",
        headers: adminHeaders(),
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20_000),
      });
      const data = (await response.json().catch(() => ({}))) as { ok?: boolean; items?: VisualComment[]; error?: string };
      if (!response.ok || !data.ok) {
        setItems((current) => current.filter((item) => item.id !== pendingId));
        setDraft({
          elementPath: payload.elementPath,
          selectedText: payload.selectedText,
          box: payload.box,
          clientX: 24,
          clientY: 24,
        });
        setDraftText(text);
        setError(data.error || "Speichern fehlgeschlagen.");
        return;
      }
      const saved = Array.isArray(data.items) ? data.items : [];
      setItems((current) => {
        const withoutPending = current.filter((item) => item.id !== pendingId);
        const seen = new Set(saved.map((item) => item.id));
        return [...saved, ...withoutPending.filter((item) => !seen.has(item.id))];
      });
    } catch {
      setItems((current) => current.filter((item) => item.id !== pendingId));
      setDraft({
        elementPath: payload.elementPath,
        selectedText: payload.selectedText,
        box: payload.box,
        clientX: 24,
        clientY: 24,
      });
      setDraftText(text);
      setError("Netzwerkfehler.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleResolved(item: VisualComment, resolved: boolean) {
    const response = await fetch("/api/admin/comments", {
      method: "PATCH",
      credentials: "same-origin",
      headers: adminHeaders(),
      body: JSON.stringify({ id: item.id, resolved }),
    });
    const data = (await response.json().catch(() => ({}))) as { items?: VisualComment[] };
    if (response.ok && Array.isArray(data.items)) setItems(data.items);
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

  if (!cms?.ready || !cms.isAdmin || pathname.startsWith("/admin")) return null;

  const overlayBox = commentMode ? dragBox || (draft?.box ?? hoverBox) : null;
  const inputLeft = draft ? Math.min(window.innerWidth - 292, Math.max(12, draft.clientX + 12)) : 12;
  const inputTop = draft
    ? Math.min(window.innerHeight - 228, Math.max(88 + (window.visualViewport?.offsetTop || 0), draft.clientY + 12))
    : 12;

  return (
    <div data-comment-chrome className="pointer-events-none">
      <div
        data-comment-ui
        className="pointer-events-auto fixed right-3 top-[calc(4.75rem+env(safe-area-inset-top))] z-[110] flex flex-col items-end gap-2"
      >
        <button
          type="button"
          aria-pressed={commentMode}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-2 text-sm shadow-lg ${
            commentMode ? "border-amber-500 bg-amber-500 text-white" : "border-border bg-white text-foreground"
          }`}
          onClick={() => {
            const next = !commentMode;
            cms.setCommentMode(next);
            if (!next) {
              setHoverBox(null);
              setDragBox(null);
              setDraft(null);
            }
          }}
        >
          Kommentarmodus
        </button>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-white px-3 py-2 text-sm text-foreground shadow-lg"
          onClick={() => cms.setCommentsOpen(!panelOpen)}
        >
          Kommentare
          <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-foreground px-1.5 text-xs text-white">
            {openCount}
          </span>
        </button>
      </div>

      {commentMode ? (
        <div className="pointer-events-none fixed inset-0 z-[92]" aria-hidden="true">
          {overlayBox ? (
            <div
              className="absolute border-2 border-amber-500 bg-amber-400/15"
              style={{
                left: overlayBox.x - window.scrollX,
                top: overlayBox.y - window.scrollY,
                width: overlayBox.width,
                height: overlayBox.height,
              }}
            />
          ) : null}
        </div>
      ) : null}

      {highlight ? (
        <div
          className="pointer-events-none fixed z-[93] border-2 border-amber-500 bg-amber-300/25"
          style={{
            left: highlight.x - window.scrollX,
            top: highlight.y - window.scrollY,
            width: highlight.width,
            height: highlight.height,
          }}
        />
      ) : null}

      {commentMode && draft ? (
        <div
          data-comment-ui
          className="pointer-events-auto fixed z-[112] w-[min(18rem,calc(100vw-1.5rem))] rounded-2xl border border-border bg-white p-3 shadow-lg"
          style={{ left: inputLeft, top: inputTop }}
        >
          <p className="mb-2 text-xs text-muted-foreground">Kommentar zur Markierung</p>
          <textarea
            className="min-h-20 w-full rounded-xl border border-border bg-white px-2 py-1.5 text-sm"
            value={draftText}
            onChange={(event) => setDraftText(event.target.value)}
            placeholder="Was soll geändert werden?"
            autoFocus
          />
          {error ? <p className="mt-1 text-xs text-destructive">{error}</p> : null}
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => setDraft(null)}>
              Abbrechen
            </button>
            <button
              type="button"
              disabled={busy || !draftText.trim()}
              className="rounded-full border border-primary bg-primary px-3 py-1 text-sm text-white disabled:opacity-50"
              onClick={() => void saveDraft()}
            >
              {busy ? "Speichert …" : "Speichern"}
            </button>
          </div>
        </div>
      ) : null}

      {panelOpen ? (
        <aside
          data-comment-ui
          className="pointer-events-auto fixed inset-x-3 bottom-[calc(var(--cms-admin-offset,5.75rem)+0.5rem)] z-[111] flex max-h-[min(52vh,26rem)] w-auto flex-col rounded-3xl border border-border bg-white shadow-lg min-[768px]:inset-x-auto min-[768px]:bottom-[calc(var(--cms-admin-offset,5.75rem)+0.75rem)] min-[768px]:right-3 min-[768px]:top-[calc(11.5rem+env(safe-area-inset-top))] min-[768px]:max-h-none min-[768px]:w-[min(22rem,calc(100vw-1.5rem))]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2">
            <p className="text-sm font-medium">Kommentare</p>
            <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => cms.setCommentsOpen(false)}>
              Schließen
            </button>
          </div>
          <div className="flex gap-1 px-3 py-2">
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
                className={`rounded-full border px-2.5 py-1 text-xs ${filter === id ? "border-primary bg-primary text-white" : "border-border"}`}
                onClick={() => setFilter(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pb-2">
            {visibleItems.length === 0 ? <p className="text-sm text-muted-foreground">Keine Kommentare.</p> : null}
            {visibleItems.map((item) => {
              const invalid = isInvalidCommentTarget(item.elementPath);
              return (
              <article key={item.id} className="rounded-2xl border border-border p-2.5">
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={item.resolved}
                    onChange={(event) => void toggleResolved(item, event.target.checked)}
                  />
                  <span className={item.resolved ? "text-muted-foreground line-through" : ""}>{item.text}</span>
                </label>
                {invalid ? (
                  <p className="mt-1 text-xs font-medium text-amber-700">Ungültiges Ziel: ganze Seite kann nicht gelöscht werden.</p>
                ) : null}
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.route}
                  {item.elementPath ? ` · ${item.elementPath}` : ""}
                </p>
                <button
                  type="button"
                  className="mt-2 rounded-full border border-border px-2.5 py-1 text-xs"
                  onClick={() => jumpTo(item)}
                >
                  Hin springen
                </button>
              </article>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-1.5 border-t border-border px-3 py-2">
            <button type="button" className="min-h-9 rounded-full border border-border px-2.5 py-1 text-xs" onClick={() => void exportComments("md", "open")}>
              Prompt offen
            </button>
            <button type="button" className="min-h-9 rounded-full border border-border px-2.5 py-1 text-xs" onClick={() => void exportComments("md", "all")}>
              Prompt alle
            </button>
            <button type="button" className="min-h-9 rounded-full border border-border px-2.5 py-1 text-xs" onClick={() => void exportComments("json", "open")}>
              Rohdaten offen
            </button>
            <button type="button" className="min-h-9 rounded-full border border-border px-2.5 py-1 text-xs" onClick={() => void exportComments("json", "all")}>
              Rohdaten alle
            </button>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
