"use client";

import { useCmsOptional } from "@/components/cms/content-provider";
import { sanitizeRichText } from "@/lib/cms/rich-text";
import type { CmsStyle } from "@/lib/cms/styles";

export function SelectionToolbar() {
  const cms = useCmsOptional();
  const selected = cms?.editMode ? cms.selectedKey : null;
  if (!cms || !selected) return null;

  return (
    <div className="flex max-h-[28vh] flex-nowrap items-center gap-2 overflow-x-auto border-b border-border px-1 pb-1.5 text-sm min-[1200px]:max-h-none min-[1200px]:flex-wrap min-[1200px]:overflow-visible">
      <span className="max-w-[14rem] shrink-0 truncate text-muted-foreground">{selected}</span>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onClick={() => window.dispatchEvent(new CustomEvent("bd-cms-demo-open", { detail: selected }))}
      >
        Bearbeiten
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          const selection = window.getSelection();
          const node = document.querySelector(`[data-cms-editable="${CSS.escape(selected)}"]`);
          if (!selection || selection.rangeCount === 0 || selection.isCollapsed || !(node instanceof HTMLElement) || !node.contains(selection.anchorNode)) {
            cms.setToast("Bitte zuerst Text im Feld markieren.");
            return;
          }
          const range = selection.getRangeAt(0);
          const strong = document.createElement("strong");
          strong.appendChild(range.extractContents());
          range.insertNode(strong);
          cms.setText(selected, sanitizeRichText(node.innerHTML));
          cms.setToast("Auswahl fett gesetzt.");
        }}
      >
        Fett
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          const selection = window.getSelection();
          const node = document.querySelector(`[data-cms-editable="${CSS.escape(selected)}"]`);
          if (!selection || selection.rangeCount === 0 || selection.isCollapsed || !(node instanceof HTMLElement) || !node.contains(selection.anchorNode)) {
            cms.setToast("Bitte zuerst Text im Feld markieren.");
            return;
          }
          const href = window.prompt("Linkziel, intern mit / oder extern mit https://", "/kontakt");
          if (!href) return;
          const safe = sanitizeRichText(`<a href="${href}">x</a>`);
          const match = safe.match(/href="([^"]+)"/);
          if (!match?.[1]) {
            cms.setToast("Dieses Linkziel ist nicht erlaubt.");
            return;
          }
          const range = selection.getRangeAt(0);
          const link = document.createElement("a");
          link.href = match[1];
          if (match[1].startsWith("https:")) link.rel = "noopener noreferrer";
          link.appendChild(range.extractContents());
          range.insertNode(link);
          cms.setText(selected, sanitizeRichText(node.innerHTML));
          cms.setToast("Link eingefügt.");
        }}
      >
        Link einfügen
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onClick={() => {
          const current = cms.style(selected) ?? {};
          const next = current.lineClamp === "none" ? "2" : "none";
          cms.setStyle(selected, { ...current, lineClamp: next });
          cms.setToast(next === "none" ? "Alle Zeilen sichtbar." : "Text auf 2 Zeilen gekürzt.");
        }}
      >
        Zeilen
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onClick={() => {
          const node = document.querySelector(`[data-cms-key="${CSS.escape(selected)}"]`);
          const field = node?.querySelector("[contenteditable='true'], textarea, input");
          const value =
            field instanceof HTMLTextAreaElement || field instanceof HTMLInputElement
              ? field.value
              : (field?.textContent ?? "").trim();
          if (!value) {
            cms.setToast("Für dieses Feld gibt es keinen Text zum Kopieren.");
            return;
          }
          try {
            sessionStorage.setItem("bd_cms_text_clip", value);
            cms.setToast("Text kopiert.");
          } catch {
            cms.setToast("Text konnte nicht kopiert werden.");
          }
        }}
      >
        Text kopieren
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onClick={() => {
          try {
            const value = sessionStorage.getItem("bd_cms_text_clip");
            if (!value) {
              cms.setToast("Es ist noch kein Text kopiert.");
              return;
            }
            cms.setText(selected, value);
            cms.setToast("Text eingefügt.");
          } catch {
            cms.setToast("Text konnte nicht eingefügt werden.");
          }
        }}
      >
        Text einfügen
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onClick={() => {
          const style = cms.style(selected);
          if (!style) {
            cms.setToast("Für dieses Feld ist noch kein eigener Stil gesetzt.");
            return;
          }
          try {
            sessionStorage.setItem("bd_cms_style_clip", JSON.stringify(style));
            cms.setToast("Stil kopiert.");
          } catch {
            cms.setToast("Stil konnte nicht kopiert werden.");
          }
        }}
      >
        Stil kopieren
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onClick={() => {
          try {
            const raw = sessionStorage.getItem("bd_cms_style_clip");
            if (!raw) return;
            cms.setStyle(selected, JSON.parse(raw) as CmsStyle);
            cms.setToast("Stil eingefügt.");
          } catch {
            cms.setToast("Stil konnte nicht eingefügt werden.");
          }
        }}
      >
        Stil einfügen
      </button>
      <button
        type="button"
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onClick={() => {
          const style = cms.style(selected);
          if (!style) {
            cms.setToast("Für dieses Feld ist noch kein eigener Stil gesetzt.");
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
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1"
        onClick={() => {
          if (cms.isFieldHidden(selected)) {
            cms.restoreField(selected);
            return;
          }
          if (!window.confirm("Dieses Feld löschen? Du kannst es über Rückgängig oder den Papierkorb wiederherstellen.")) return;
          cms.hideField(selected, selected);
        }}
      >
        {cms.isFieldHidden(selected) ? "Wiederherstellen" : "Löschen"}
      </button>
      <button type="button" className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border px-3 py-1" onClick={() => cms.setSelectedKey(null)}>
        Auswahl aufheben
      </button>
    </div>
  );
}
