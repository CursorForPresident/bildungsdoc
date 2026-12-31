"use client";

import Link from "next/link";
import { Focus, LogOut, MessageSquare, Pencil, Redo2, RotateCcw, Save } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { NewPageFlow } from "@/components/cms/new-page-flow";
import { ShortcutSheet } from "@/components/cms/shortcut-sheet";
import { useCmsOptional } from "@/components/cms/content-provider";
import { SelectionToolbar } from "@/components/cms/selection-toolbar";
import { editPageChoices } from "@/lib/cms/edit-path";
import { VIEWPORTS, type PreviewMode } from "@/lib/cms/viewport";

export function AdminBar() {
  const cms = useCmsOptional();
  const pathname = usePathname();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const framed = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("cmsFrame") === "1",
    () => false,
  );
  const [shortcuts, setShortcuts] = useState(false);
  const [newPageOpen, setNewPageOpen] = useState(false);
  const [openComments, setOpenComments] = useState(0);
  const visible = Boolean(cms?.ready && cms.isAdmin && !pathname?.startsWith("/admin"));
  const canvasParent = Boolean(cms?.preview && cms.preview !== "off" && !framed);

  useEffect(() => {
    const selectionOpen = Boolean(visible && !canvasParent && cms?.editMode && cms.selectedKey);
    document.documentElement.dataset.adminBar = visible && !canvasParent ? "true" : "false";
    document.documentElement.dataset.cmsFocus = cms?.focusMode ? "true" : "false";
    document.documentElement.dataset.cmsSelection = selectionOpen ? "true" : "false";
    document.documentElement.style.setProperty("--cms-admin-offset", selectionOpen ? "9.75rem" : "5.75rem");
    return () => {
      document.documentElement.dataset.adminBar = "false";
      document.documentElement.dataset.cmsFocus = "false";
      document.documentElement.dataset.cmsSelection = "false";
      document.documentElement.style.removeProperty("--cms-admin-offset");
    };
  }, [canvasParent, cms?.editMode, cms?.focusMode, cms?.selectedKey, visible]);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    void fetch(`/api/admin/comments?t=${Date.now()}`, { credentials: "same-origin", cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { items?: Array<{ resolved?: boolean }> } | null) => {
        if (cancelled || !data || !Array.isArray(data.items)) return;
        setOpenComments(data.items.filter((item) => !item.resolved).length);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [cms?.commentsOpen, visible]);

  useEffect(() => {
    const sync = () => setNavOpen(document.documentElement.dataset.mobileNav === "open");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mobile-nav"] });
    return () => observer.disconnect();
  }, []);

  async function saveNow() {
    if (!cms) return;
    setBusy(true);
    const result = await cms.save();
    setMessage(result.ok ? "Gespeichert." : result.error || "Speichern fehlgeschlagen.");
    setBusy(false);
  }

  useEffect(() => {
    if (!visible || !cms) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "?" && !event.ctrlKey && !event.metaKey) {
        const target = event.target as HTMLElement | null;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
        event.preventDefault();
        setShortcuts(true);
      }
      if (event.key === "Escape") {
        cms.setSelectedKey(null);
        setShortcuts(false);
      }
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "s") return;
      event.preventDefault();
      if (!cms.dirty || busy) return;
      void saveNow();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, cms, visible]);

  if (!visible || !cms || canvasParent) return <ShortcutSheet open={shortcuts} onClose={() => setShortcuts(false)} />;

  return (
    <>
      <ShortcutSheet open={shortcuts} onClose={() => setShortcuts(false)} />
      {navOpen ? null : (
        <div data-comment-ui className="fixed left-3 top-[calc(4.75rem+env(safe-area-inset-top))] z-[94] hidden flex-col items-start gap-2 min-[1200px]:flex">
          <button
            type="button"
            onClick={() => {
              const next = !cms.focusMode;
              cms.setFocusMode(next);
              if (next && !cms.editMode) cms.setEditMode(true);
            }}
            data-tutorial="focus"
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-2 text-sm shadow-lg ${
              cms.focusMode
                ? "border-sky-400 bg-sky-500 text-white shadow-[0_0_0_4px_rgba(56,189,248,0.25)]"
                : "border-border bg-white text-foreground"
            }`}
          >
            <Focus className="h-3.5 w-3.5" />
            Fokusmodus
          </button>
        </div>
      )}

      {newPageOpen ? (
        <div className="fixed inset-x-3 bottom-[calc(var(--cms-admin-offset,5.75rem)+env(safe-area-inset-bottom))] z-[115] mx-auto max-w-lg rounded-3xl border border-border bg-white p-4 shadow-lg">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-medium">+ Neue Seite</p>
            <button type="button" className="rounded-full border border-border px-3 py-1 text-sm" onClick={() => setNewPageOpen(false)}>
              Schließen
            </button>
          </div>
          <NewPageFlow compact onDone={() => setNewPageOpen(false)} />
        </div>
      ) : null}
      {navOpen ? null : (
      <div
        data-admin-bar
        className="fixed bottom-0 left-0 right-0 z-[90] border-t border-border bg-white/95 px-2 pt-1.5 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] backdrop-blur-sm min-[1200px]:px-3 min-[1200px]:pt-2"
        style={{ paddingBottom: "max(0.4rem, env(safe-area-inset-bottom))" }}
      >
        {cms.editMode && !cms.commentMode ? <SelectionToolbar /> : null}
        <div className="flex items-center gap-1.5 overflow-x-auto text-sm min-[1200px]:flex-wrap min-[1200px]:gap-2">
          <button
            type="button"
            data-tutorial="pencils"
            aria-pressed={cms.editMode}
            title={cms.editMode ? "Bearbeitung beenden" : "Texte und Bilder auf der Seite bearbeiten"}
            className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-2 ${
              cms.editMode ? "border-primary bg-primary text-white" : "border-border"
            }`}
            onClick={() => {
              if (cms.commentMode) cms.setCommentMode(false);
              cms.setEditMode(!cms.editMode);
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{cms.editMode ? "Stifte an" : "Stifte aus"}</span>
          </button>
          <button
            type="button"
            data-tutorial="save"
            disabled={busy || !cms.dirty}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-primary bg-primary px-2.5 py-2 text-white disabled:opacity-50"
            onClick={() => void saveNow()}
          >
            <Save className="h-3.5 w-3.5" />
            {busy ? "Speichert …" : "Speichern"}
          </button>
          <button
            type="button"
            aria-pressed={cms.commentMode}
            className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-2 ${
              cms.commentMode ? "border-amber-500 bg-amber-500 text-white" : "border-border"
            }`}
            onClick={() => cms.setCommentMode(!cms.commentMode)}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Kommentarmodus
          </button>
          <button
            type="button"
            aria-pressed={cms.commentsOpen}
            className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-2 ${
              cms.commentsOpen ? "border-primary bg-primary text-white" : "border-border"
            }`}
            onClick={() => cms.setCommentsOpen(!cms.commentsOpen)}
          >
            Kommentare
            <span className={`inline-flex min-w-6 items-center justify-center rounded-full px-1.5 text-xs ${cms.commentsOpen ? "bg-white text-foreground" : "bg-foreground text-white"}`}>
              {openComments}
            </span>
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-2.5 py-2"
            onClick={() => {
              cms.setEditMode(false);
              cms.setFocusMode(false);
              cms.setCommentMode(false);
              cms.setCommentsOpen(false);
              setMessage("Vorschau: Bearbeitung ist aus.");
            }}
          >
            Vorschau
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-2.5 py-2"
            onClick={() => setNewPageOpen((value) => !value)}
          >
            + Neue Seite
          </button>
          <button
            type="button"
            disabled={!cms.canUndo}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border px-2.5 py-2 disabled:opacity-50"
            onClick={() => {
              cms.undo();
              setMessage("Schritt zurückgenommen.");
            }}
            aria-label="Rückgängig"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden min-[1200px]:inline">Rückgängig</span>
          </button>
          <button
            type="button"
            disabled={!cms.canRedo}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-border px-2.5 py-2 disabled:opacity-50"
            onClick={() => cms.redo()}
            aria-label="Wiederholen"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <label className="inline-flex min-h-11 shrink-0 items-center">
            <span className="sr-only">Viewport</span>
            <select
              className="min-h-11 rounded-full border border-border bg-white px-2.5 text-sm"
              value={cms.preview}
              onChange={(event) => cms.setPreview(event.target.value as PreviewMode)}
            >
              <option value="off">Volle Seite</option>
              {VIEWPORTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-2.5 py-2 ${cms.simpleMode ? "border-primary bg-primary text-white" : "border-border"}`}
            onClick={() => cms.setSimpleMode(!cms.simpleMode)}
          >
            {cms.simpleMode ? "Einfacher Modus" : "Expertenmodus"}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !cms.focusMode;
              cms.setFocusMode(next);
              if (next && !cms.editMode) cms.setEditMode(true);
            }}
            className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border px-2.5 py-2 min-[1200px]:hidden ${
              cms.focusMode ? "border-sky-400 bg-sky-500 text-white" : "border-border"
            }`}
            aria-pressed={cms.focusMode}
            aria-label="Fokusmodus"
          >
            <Focus className="h-3.5 w-3.5" />
          </button>
          {cms.draftAvailable ? (
            <button type="button" className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-2.5 py-2" onClick={() => cms.restoreDraft()}>
              Autosave laden
            </button>
          ) : null}
          <label className="inline-flex min-h-11 shrink-0 items-center">
            <span className="sr-only">Seite wechseln</span>
            <select
              className="min-h-11 max-w-[11rem] rounded-full border border-border bg-white px-2.5 text-sm"
              value={pathname || "/"}
              onChange={(event) => cms.startWebsiteEdit(event.target.value)}
            >
              {(editPageChoices(cms.sitePages).some((item) => item.href === (pathname || "/"))
                ? editPageChoices(cms.sitePages)
                : [{ href: pathname || "/", label: pathname || "/" }, ...editPageChoices(cms.sitePages)]
              ).map((item) => (
                <option key={item.href} value={item.href}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <Link href="/admin" className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-2.5 py-2">
            Übersicht
          </Link>
          <button type="button" className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-2.5 py-2" onClick={() => setShortcuts(true)}>
            ?
          </button>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border px-2.5 py-2"
            onClick={() => void cms.logout()}
            aria-label="Logout"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden min-[430px]:inline">Logout</span>
          </button>
          <span className="hidden px-2 text-muted-foreground min-[1200px]:inline" role="status">
            {cms.lockHint ||
              (cms.dirty
                ? cms.autosaveAt
                  ? "Automatisch gespeichert"
                  : "Wird automatisch gespeichert …"
                : message || "Alles gespeichert")}
          </span>
        </div>
      </div>
      )}
    </>
  );
}
