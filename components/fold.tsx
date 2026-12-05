"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export function Fold({ title, children }: { title: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState(0);
  const innerRef = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useLayoutEffect(() => {
    const node = innerRef.current;
    if (!node || !open) return;
    const measure = () => setHeight(node.scrollHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [open, children]);

  return (
    <div>
      <button
        type="button"
        className="flex min-h-11 w-full items-center justify-between gap-4 py-3 text-left text-base font-medium"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="min-w-0">{title}</span>
        <span aria-hidden className="fold-mark" data-open={open ? "true" : "false"}>
          +
        </span>
      </button>
      <div
        id={panelId}
        role="region"
        className="fold-panel"
        inert={!open}
        style={{ height: open ? height : 0, opacity: open ? 1 : 0 }}
      >
        <div ref={innerRef} className="pb-4">
          {children}
        </div>
      </div>
    </div>
  );
}
