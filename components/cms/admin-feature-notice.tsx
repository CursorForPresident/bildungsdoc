"use client";

import { X } from "lucide-react";
import { useEffect, useId, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

type Props = {
  open: boolean;
  onClose: () => void;
};

const subscribeMounted = () => () => {};

export function AdminFeatureNotice({ open, onClose }: Props) {
  const mounted = useSyncExternalStore(subscribeMounted, () => true, () => false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg rounded-3xl border border-border bg-background p-5 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs tracking-[0.14em] text-muted-foreground">NEU IM ADMIN</p>
            <h2 id={titleId} className="mt-2 font-display text-2xl font-medium tracking-[-0.03em]">
              Automatisches Speichern ist da
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border"
            aria-label="Schließen"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Dieses Feature wurde hinzugefügt: Änderungen werden jetzt automatisch gespeichert. So entstehen keine Speicherlücken, auch wenn Speichern einmal vergessen wird. Die automatischen Stände bleiben drei Tage lang erhalten und lassen sich unter Sicherung wiederherstellen. Mit Speichern erscheinen die Änderungen weiterhin auf der Website.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-full border border-primary bg-primary px-4 py-2 text-sm text-white"
        >
          Verstanden
        </button>
      </div>
    </div>,
    document.body,
  );
}
