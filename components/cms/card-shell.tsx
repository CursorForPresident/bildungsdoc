"use client";

import { useRef } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { useResolvedCmsStyle } from "@/components/cms/use-resolved-style";
import { PADDING_TOKENS, type CmsStyle } from "@/lib/cms/styles";

export function CardShell({
  cardKey,
  className,
  children,
}: {
  cardKey: string;
  className?: string;
  children: React.ReactNode;
}) {
  const cms = useCmsOptional();
  const style = useResolvedCmsStyle(cardKey);
  const startY = useRef(0);
  const startHeight = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const maxHeight = style?.maxHeight;
  const minHeight = style?.minHeight;
  const paddingBottom = style?.paddingBottom;

  function write(patch: CmsStyle) {
    if (!cms) return;
    cms.setStyle(cardKey, { ...(cms.style(cardKey) ?? {}), ...patch });
  }

  return (
    <div
      ref={boxRef}
      className={`relative ${className ?? ""}`}
      style={{
        maxHeight: maxHeight || undefined,
        minHeight: minHeight || undefined,
        paddingBottom: paddingBottom || undefined,
        overflow: maxHeight ? "hidden" : undefined,
      }}
      data-cms-card={cardKey}
    >
      {children}
      {cms?.editMode ? (
        <button
          type="button"
          aria-label="Kartenhöhe kürzen"
          data-cms-handle
          className="absolute inset-x-8 bottom-1 z-40 mx-auto flex h-6 w-16 cursor-ns-resize items-center justify-center rounded-full border border-border bg-white text-[10px] shadow"
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
            startY.current = event.clientY;
            startHeight.current = boxRef.current?.getBoundingClientRect().height ?? 0;
            const move = (next: PointerEvent) => {
              const height = Math.max(96, Math.round(startHeight.current + (next.clientY - startY.current)));
              write({ maxHeight: `${height}px` });
            };
            const stop = () => {
              window.removeEventListener("pointermove", move);
              window.removeEventListener("pointerup", stop);
            };
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", stop);
          }}
        >
          Höhe
        </button>
      ) : null}
      {cms?.editMode ? (
        <label data-cms-handle className="absolute bottom-8 right-2 z-40 rounded-full border border-border bg-white px-2 py-1 text-[10px] shadow">
          Padding
          <input
            type="range"
            min={0}
            max={PADDING_TOKENS.length - 1}
            value={Math.max(0, PADDING_TOKENS.indexOf((paddingBottom as (typeof PADDING_TOKENS)[number]) || "16px"))}
            onChange={(event) => write({ paddingBottom: PADDING_TOKENS[Number(event.target.value)] })}
            className="ml-1 w-16 align-middle"
          />
        </label>
      ) : null}
      {cms?.editMode && maxHeight ? (
        <button
          type="button"
          data-cms-handle
          className="absolute bottom-8 left-2 z-40 rounded-full border border-border bg-white px-2 py-1 text-[10px] shadow"
          onClick={() => {
            const current = cms.style(cardKey) ?? {};
            const next = { ...current };
            delete next.maxHeight;
            cms.setStyle(cardKey, Object.keys(next).length ? next : undefined);
          }}
        >
          Höhe zurücksetzen
        </button>
      ) : null}
    </div>
  );
}
