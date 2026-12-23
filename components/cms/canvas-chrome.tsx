"use client";

import { useEffect } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import type { CmsStyle } from "@/lib/cms/styles";

export function CanvasChrome({ children }: { children: React.ReactNode }) {
  const cms = useCmsOptional();
  const selected = cms?.editMode ? cms.selectedKey : null;

  useEffect(() => {
    if (!cms?.editMode || !selected) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const style = cms.style(selected) ?? {};
      const step = event.shiftKey ? 5 : 1;
      if (event.key === "ArrowLeft") cms.setStyle(selected, { ...style, focusX: String(Math.max(0, Number(style.focusX ?? "50") - step)) });
      if (event.key === "ArrowRight") cms.setStyle(selected, { ...style, focusX: String(Math.min(100, Number(style.focusX ?? "50") + step)) });
      if (event.key === "ArrowUp") cms.setStyle(selected, { ...style, focusY: String(Math.max(0, Number(style.focusY ?? "50") - step)) });
      if (event.key === "ArrowDown") cms.setStyle(selected, { ...style, focusY: String(Math.min(100, Number(style.focusY ?? "50") + step)) });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cms, selected]);

  return (
    <>
      {children}
      {selected ? (
        <div className="fixed bottom-24 left-3 z-[110] flex max-w-[calc(100%-1.5rem)] flex-wrap items-center gap-2 rounded-2xl border border-border bg-white px-3 py-2 text-sm shadow-lg min-[1200px]:bottom-28">
          <span className="max-w-[14rem] truncate text-muted-foreground">{selected}</span>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => window.dispatchEvent(new CustomEvent("bd-cms-demo-open", { detail: selected }))}
          >
            Bearbeiten
          </button>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => {
              const node = document.querySelector(`[data-cms-key="${CSS.escape(selected)}"]`);
              const field = node?.querySelector("[contenteditable='true'], textarea, input");
              const value =
                field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement
                  ? field.value
                  : (field?.textContent ?? "").trim();
              if (!value) {
                cms?.setToast("Für dieses Feld gibt es keinen Text zum Kopieren.");
                return;
              }
              try {
                sessionStorage.setItem("bd_cms_text_clip", value);
                cms?.setToast("Text kopiert.");
              } catch {
                cms?.setToast("Text konnte nicht kopiert werden.");
              }
            }}
          >
            Text kopieren
          </button>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => {
              try {
                const value = sessionStorage.getItem("bd_cms_text_clip");
                if (!value || !cms) {
                  cms?.setToast("Es ist noch kein Text kopiert.");
                  return;
                }
                cms.setText(selected, value);
                cms.setToast("Text eingefügt.");
              } catch {
                cms?.setToast("Text konnte nicht eingefügt werden.");
              }
            }}
          >
            Text einfügen
          </button>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => {
              const style = cms?.style(selected);
              if (!style) {
                cms?.setToast("Für dieses Feld ist noch kein eigener Stil gesetzt.");
                return;
              }
              try {
                sessionStorage.setItem("bd_cms_style_clip", JSON.stringify(style));
                cms?.setToast("Stil kopiert.");
              } catch {
                cms?.setToast("Stil konnte nicht kopiert werden.");
              }
            }}
          >
            Stil kopieren
          </button>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => {
              try {
                const raw = sessionStorage.getItem("bd_cms_style_clip");
                if (!raw || !cms) return;
                cms.setStyle(selected, JSON.parse(raw) as CmsStyle);
                cms.setToast("Stil eingefügt.");
              } catch {
                cms?.setToast("Stil konnte nicht eingefügt werden.");
              }
            }}
          >
            Stil einfügen
          </button>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => {
              const style = cms?.style(selected);
              if (!style || !cms) {
                cms?.setToast("Für dieses Feld ist noch kein eigener Stil gesetzt.");
                return;
              }
              const base = { ...style };
              delete base.tablet;
              delete base.mobile;
              cms.setStyle(selected, base);
              cms.setToast("Stil gilt jetzt für alle Geräte.");
            }}
          >
            Alle Geräte
          </button>
          <button
            type="button"
            className="rounded-full border border-border px-3 py-1"
            onClick={() => {
              if (!cms) return;
              if (cms.isFieldHidden(selected)) {
                cms.restoreField(selected);
                return;
              }
              if (!window.confirm("Dieses Feld löschen? Du kannst es über Rückgängig oder den Papierkorb wiederherstellen.")) return;
              cms.hideField(selected, selected);
            }}
          >
            {cms?.isFieldHidden(selected) ? "Wiederherstellen" : "Löschen"}
          </button>
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={() => cms?.setSelectedKey(null)}>
            Auswahl aufheben
          </button>
        </div>
      ) : null}
      {cms?.toast ? (
        <div className="fixed bottom-24 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-white px-4 py-2 text-sm shadow-lg">
          <span>{cms.toast}</span>
          {cms.canUndo ? (
            <button
              type="button"
              className="underline"
              onClick={() => {
                cms.undo();
                cms.setToast("");
              }}
            >
              Rückgängig
            </button>
          ) : null}
          <button type="button" className="text-muted-foreground" onClick={() => cms.setToast("")}>
            Schließen
          </button>
        </div>
      ) : null}
    </>
  );
}
