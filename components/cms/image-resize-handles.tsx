"use client";

import { useRef, useState } from "react";
import type { CmsStyle } from "@/lib/cms/styles";

type Corner = "nw" | "ne" | "sw" | "se";

const CORNERS: Array<{ id: Corner; className: string; cursor: string; label: string }> = [
  { id: "nw", className: "left-0 top-0", cursor: "nwse-resize", label: "Bildgröße oben links" },
  { id: "ne", className: "right-0 top-0", cursor: "nesw-resize", label: "Bildgröße oben rechts" },
  { id: "sw", className: "bottom-0 left-0", cursor: "nesw-resize", label: "Bildgröße unten links" },
  { id: "se", className: "bottom-0 right-0", cursor: "nwse-resize", label: "Bildgröße unten rechts" },
];

function clampSize(value: number) {
  return Math.min(2400, Math.max(24, Math.round(value)));
}

export function ImageResizeHandles({
  visible,
  style,
  onLive,
  onCommit,
}: {
  visible: boolean;
  style?: CmsStyle;
  onLive: (next: { width: string; height: string }) => void;
  onCommit: (next: CmsStyle) => void;
}) {
  const [label, setLabel] = useState("");
  const dragging = useRef(false);

  function start(corner: Corner, event: React.PointerEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    const host = event.currentTarget.parentElement;
    if (!(host instanceof HTMLElement)) return;
    const box = host.getBoundingClientRect();
    const startW = box.width;
    const startH = box.height;
    const startX = event.clientX;
    const startY = event.clientY;
    const ratio = startW / Math.max(startH, 1);
    dragging.current = true;
    host.setPointerCapture?.(event.pointerId);

    const move = (next: PointerEvent) => {
      const dx = next.clientX - startX;
      const dy = next.clientY - startY;
      const signedX = corner.includes("w") ? -dx : dx;
      const signedY = corner.includes("n") ? -dy : dy;
      const delta = Math.abs(signedX) > Math.abs(signedY) ? signedX : signedY;
      const width = clampSize(startW + delta);
      const height = clampSize(width / ratio);
      const parentW = host.parentElement?.getBoundingClientRect().width || width;
      const widthValue = parentW > 0 && width / parentW <= 1 ? `${Math.round((width / parentW) * 1000) / 10}%` : `${width}px`;
      const size = { width: widthValue, height: `${height}px` };
      setLabel(`${width}×${height}px · ${size.width}`);
      onLive(size);
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      dragging.current = false;
      const liveW = host.style.width || style?.width;
      const liveH = host.style.height || style?.height;
      if (liveW && liveH) onCommit({ ...(style ?? {}), width: liveW, height: liveH });
      window.setTimeout(() => setLabel(""), 700);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  }

  if (!visible) return null;

  return (
    <>
      {CORNERS.map((corner) => (
        <button
          key={corner.id}
          type="button"
          data-cms-handle
          data-cms-resize
          aria-label={corner.label}
          className={`absolute z-50 flex size-11 items-center justify-center ${corner.className}`}
          style={{ cursor: corner.cursor, touchAction: "none" }}
          onPointerDown={(event) => start(corner.id, event)}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
        >
          <span className="size-3.5 rounded-[3px] border-2 border-white bg-foreground shadow-md min-[768px]:size-3" />
        </button>
      ))}
      {label ? (
        <span className="pointer-events-none absolute left-1/2 top-2 z-50 -translate-x-1/2 rounded-full bg-foreground px-2 py-0.5 text-[11px] text-white shadow">
          {label}
        </span>
      ) : null}
    </>
  );
}
