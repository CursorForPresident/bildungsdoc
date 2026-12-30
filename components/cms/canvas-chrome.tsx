"use client";

import { useEffect } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";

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
      {cms?.toast ? (
        <div className="fixed bottom-[calc(var(--cms-admin-offset,5.75rem)+env(safe-area-inset-bottom))] left-3 z-[100] flex max-w-[min(28rem,calc(100vw-1.5rem))] items-center gap-3 rounded-full border border-border bg-white px-4 py-2 text-sm shadow-lg min-[768px]:left-4">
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
