"use client";

import { useRef } from "react";
import type { CmsStyle } from "@/lib/cms/styles";

type Handle = "nw" | "ne" | "sw" | "se" | "n" | "s" | "e" | "w";

function clamp(value: number) {
  return Math.min(45, Math.max(0, Math.round(value)));
}

export function ImageFrameEditor({
  src,
  style,
  onChange,
}: {
  src: string;
  style: CmsStyle;
  onChange: (next: CmsStyle) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const focusX = Number(style.focusX ?? "50");
  const focusY = Number(style.focusY ?? "50");
  const scale = Number(style.scale ?? "1");
  const cropL = Number(style.cropL ?? "0");
  const cropT = Number(style.cropT ?? "0");
  const cropR = Number(style.cropR ?? "0");
  const cropB = Number(style.cropB ?? "0");
  const rotate = style.rotate ?? "0";
  const locked = style.aspectLock === "1";

  function point(event: React.PointerEvent) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return { x: 50, y: 50 };
    return {
      x: Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((event.clientY - rect.top) / rect.height) * 100)),
    };
  }

  function startFocus(event: React.PointerEvent) {
    event.preventDefault();
    const move = (next: PointerEvent) => {
      const rect = frameRef.current?.getBoundingClientRect();
      if (!rect) return;
      onChange({
        ...style,
        focusX: String(Math.round(((next.clientX - rect.left) / rect.width) * 100)),
        focusY: String(Math.round(((next.clientY - rect.top) / rect.height) * 100)),
      });
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    const first = point(event);
    onChange({ ...style, focusX: String(Math.round(first.x)), focusY: String(Math.round(first.y)) });
  }

  function startCrop(handle: Handle, event: React.PointerEvent) {
    event.preventDefault();
    event.stopPropagation();
    const start = { cropL, cropT, cropR, cropB, x: event.clientX, y: event.clientY };
    const move = (next: PointerEvent) => {
      const rect = frameRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dx = ((next.clientX - start.x) / rect.width) * 100;
      const dy = ((next.clientY - start.y) / rect.height) * 100;
      let nextL = start.cropL;
      let nextT = start.cropT;
      let nextR = start.cropR;
      let nextB = start.cropB;
      if (handle.includes("w")) nextL = clamp(start.cropL + dx);
      if (handle.includes("e")) nextR = clamp(start.cropR - dx);
      if (handle.includes("n")) nextT = clamp(start.cropT + dy);
      if (handle.includes("s")) nextB = clamp(start.cropB - dy);
      if (locked) {
        const avgX = Math.round((nextL + nextR) / 2);
        const avgY = Math.round((nextT + nextB) / 2);
        nextL = avgX;
        nextR = avgX;
        nextT = avgY;
        nextB = avgY;
      }
      onChange({
        ...style,
        cropL: String(nextL),
        cropT: String(nextT),
        cropR: String(nextR),
        cropB: String(nextB),
      });
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  const handles: Array<{ id: Handle; className: string }> = [
    { id: "nw", className: "left-0 top-0" },
    { id: "ne", className: "right-0 top-0" },
    { id: "sw", className: "left-0 bottom-0" },
    { id: "se", className: "right-0 bottom-0" },
    { id: "n", className: "left-1/2 top-0 -translate-x-1/2" },
    { id: "s", className: "bottom-0 left-1/2 -translate-x-1/2" },
    { id: "e", className: "right-0 top-1/2 -translate-y-1/2" },
    { id: "w", className: "left-0 top-1/2 -translate-y-1/2" },
  ];

  return (
    <div className="rounded-3xl border border-border p-4">
      <p className="text-xs tracking-[0.14em] text-muted-foreground">BILDRAHMEN</p>
      <div
        ref={frameRef}
        className="relative mt-3 aspect-video cursor-crosshair overflow-hidden rounded-2xl border border-border bg-secondary"
        onPointerDown={startFocus}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          className="h-full w-full"
          style={{
            objectFit: style.objectFit || "cover",
            objectPosition: `${focusX}% ${focusY}%`,
            transform: `rotate(${rotate}deg) scale(${scale})`,
            transformOrigin: `${focusX}% ${focusY}%`,
            clipPath: `inset(${cropT}% ${cropR}% ${cropB}% ${cropL}%)`,
          }}
        />
        <span
          className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-sky-500"
          style={{ left: `${focusX}%`, top: `${focusY}%` }}
        />
        {handles.map((handle) => (
          <button
            key={handle.id}
            type="button"
            aria-label={`Zuschnitt ${handle.id}`}
            className={`absolute h-3.5 w-3.5 rounded-sm border border-white bg-neutral-900 ${handle.className}`}
            onPointerDown={(event) => startCrop(handle.id, event)}
          />
        ))}
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-xs">
          Zoom {scale.toFixed(2)}×
          <input
            type="range"
            min={1}
            max={2.5}
            step={0.05}
            value={scale}
            onChange={(event) => onChange({ ...style, scale: event.target.value })}
          />
        </label>
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={locked}
            onChange={(event) => onChange({ ...style, aspectLock: event.target.checked ? "1" : undefined })}
          />
          Seitenverhältnis schützen
        </label>
        <button
          type="button"
          className="rounded-full border border-border px-3 py-2 text-sm"
          onClick={() => {
            const order = ["0", "90", "180", "270"] as const;
            const next = order[(order.indexOf(rotate as (typeof order)[number]) + 1) % order.length];
            onChange({ ...style, rotate: next === "0" ? undefined : next });
          }}
        >
          90° drehen
        </button>
        <button
          type="button"
          className="rounded-full border border-border px-3 py-2 text-sm"
          onClick={() =>
            onChange({
              ...style,
              cropL: undefined,
              cropT: undefined,
              cropR: undefined,
              cropB: undefined,
              rotate: undefined,
              scale: undefined,
            })
          }
        >
          Rahmen zurücksetzen
        </button>
      </div>
    </div>
  );
}
