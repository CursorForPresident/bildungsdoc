"use client";

import { useState } from "react";
import type { CmsStyle } from "@/lib/cms/styles";

function readPx(value: string | undefined, fallback: number) {
  const n = Number.parseInt(value || "", 10);
  return Number.isFinite(n) ? n : fallback;
}

function clampGap(value: number) {
  return Math.min(320, Math.max(0, Math.round(value)));
}

export function FieldSpaceHandles({
  visible,
  style,
  onCommit,
}: {
  visible: boolean;
  style?: CmsStyle;
  onCommit: (next: CmsStyle) => void;
}) {
  const [live, setLive] = useState("");

  function start(side: "marginTop" | "marginBottom", event: React.PointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const startY = event.clientY;
    const startValue = readPx(style?.[side], 0);
    const move = (next: PointerEvent) => {
      const delta = side === "marginTop" ? startY - next.clientY : next.clientY - startY;
      const px = clampGap(startValue + delta);
      setLive(`${px}px`);
      const host = (event.currentTarget as HTMLElement).closest("[data-cms-key]");
      if (host instanceof HTMLElement) host.style[side] = `${px}px`;
    };
    const stop = (next: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      const delta = side === "marginTop" ? startY - next.clientY : next.clientY - startY;
      const px = clampGap(startValue + delta);
      onCommit({ ...(style ?? {}), [side]: `${px}px` });
      window.setTimeout(() => setLive(""), 700);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  }

  if (!visible) return null;

  return (
    <>
      <button
        type="button"
        data-cms-handle
        aria-label="Abstand oben ziehen"
        className="absolute left-1/2 top-0 z-50 flex h-11 w-24 -translate-x-1/2 items-center justify-center"
        style={{ touchAction: "none", cursor: "ns-resize" }}
        onPointerDown={(event) => start("marginTop", event)}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <span className="h-1.5 w-10 rounded-full bg-foreground/70 shadow" />
      </button>
      <button
        type="button"
        data-cms-handle
        aria-label="Abstand unten ziehen"
        className="absolute bottom-0 left-1/2 z-50 flex h-11 w-24 -translate-x-1/2 items-center justify-center"
        style={{ touchAction: "none", cursor: "ns-resize" }}
        onPointerDown={(event) => start("marginBottom", event)}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <span className="h-1.5 w-10 rounded-full bg-foreground/70 shadow" />
      </button>
      {live ? (
        <span className="pointer-events-none absolute left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground px-2 py-0.5 text-[11px] text-white">
          {live}
        </span>
      ) : null}
    </>
  );
}
