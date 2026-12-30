"use client";

export function ShortcutSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[130] flex items-end justify-center bg-black/30 p-4 sm:items-center" role="dialog" aria-label="Tastaturkürzel">
      <div className="w-full max-w-md rounded-3xl border border-border bg-white p-5 text-sm shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-medium">Tastaturkürzel</h2>
          <button type="button" className="rounded-full border border-border px-3 py-1" onClick={onClose}>
            Schließen
          </button>
        </div>
        <ul className="mt-4 grid gap-2">
          <li>Strg/Cmd + S speichert</li>
          <li>Strg/Cmd + Z nimmt zurück</li>
          <li>Strg/Cmd + Umschalt + Z wiederholt</li>
          <li>Esc schließt Dialoge und hebt die Auswahl auf</li>
          <li>Pfeiltasten verschieben Fokus oder Auswahl fein</li>
          <li>/ öffnet die Einfüge-Palette</li>
          <li>Strg/Cmd + C kopiert den gewählten Block</li>
          <li>Strg/Cmd + V fügt den kopierten Block ein</li>
          <li>Strg/Cmd + D dupliziert den gewählten Block</li>
          <li>Strg/Cmd + K öffnet die Befehlspalette</li>
          <li>Strg/Cmd + Umschalt + C öffnet die Code-Ansicht</li>
          <li>Entf löscht den gewählten Block</li>
          <li>? zeigt diese Übersicht</li>
        </ul>
      </div>
    </div>
  );
}
