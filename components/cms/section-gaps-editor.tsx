"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCmsOptional } from "@/components/cms/content-provider";
import { collectGapPairs, type GapPair } from "@/components/cms/section-gaps";
import { breakpointFromPreview, breakpointFromWidth, type CmsBreakpoint } from "@/lib/cms/preview-mode";
import { resolveStyle, writeBreakpointStyle, type CmsStyle } from "@/lib/cms/styles";

type HandlePos = GapPair & { top: number; measured: number };

function currentBreakpoint(preview: string | undefined, width: number): CmsBreakpoint {
  if (preview && preview !== "off") return breakpointFromPreview(preview as "mobile" | "ipad" | "ipadLand" | "laptop" | "desktop" | "off", width);
  return breakpointFromWidth(width);
}

function gapFor(style: CmsStyle | undefined, breakpoint: CmsBreakpoint) {
  return resolveStyle(style, breakpoint)?.gap;
}

function sidePadding(node: HTMLElement, side: "paddingTop" | "paddingBottom") {
  const own = Number.parseFloat(getComputedStyle(node)[side]) || 0;
  const inner = node.querySelector<HTMLElement>(":scope > .section-space, :scope > .section-wrap");
  const innerPad = inner ? Number.parseFloat(getComputedStyle(inner)[side]) || 0 : 0;
  return Math.max(own, innerPad);
}

function visualGap(prev: HTMLElement, next: HTMLElement) {
  const prevBox = prev.getBoundingClientRect();
  const nextBox = next.getBoundingClientRect();
  const between = Math.max(0, nextBox.top - prevBox.bottom);
  return Math.round(between + sidePadding(prev, "paddingBottom") + sidePadding(next, "paddingTop"));
}

function clampGap(value: number) {
  return Math.min(320, Math.max(0, Math.round(value)));
}

export function SectionGapsEditor({ pageId }: { pageId: string }) {
  const cms = useCmsOptional();
  const [handles, setHandles] = useState<HandlePos[]>([]);
  const [breakpoint, setBreakpoint] = useState<CmsBreakpoint>("desktop");
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [activeKey, setActiveKey] = useState("");
  const [live, setLive] = useState("");
  const draggedRef = useRef(false);

  useEffect(() => {
    const measure = () => {
      const main = document.querySelector("main#inhalt");
      if (!(main instanceof HTMLElement)) return;
      if (getComputedStyle(main).position === "static") main.style.position = "relative";
      setHost(main);
      const width = window.innerWidth;
      setBreakpoint((current) => currentBreakpoint(cms?.preview, width) || current);
      const next = collectGapPairs(pageId).map((pair) => {
        const prevBox = pair.prev.getBoundingClientRect();
        const nextBox = pair.next.getBoundingClientRect();
        const mainBox = main.getBoundingClientRect();
        const measured = visualGap(pair.prev, pair.next);
        const gapMid = (prevBox.bottom + nextBox.top) / 2;
        return {
          ...pair,
          measured,
          top: gapMid - mainBox.top - 18,
        };
      });
      setHandles(next);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const main = document.querySelector("main#inhalt");
    const observer = main ? new ResizeObserver(measure) : null;
    if (main && observer) observer.observe(main);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [cms?.preview, cms?.overrides.styles, pageId]);

  function writeGap(key: string, value: string | undefined, target: CmsBreakpoint) {
    if (!cms) return;
    const current = cms.style(key) ?? {};
    if (!value) {
      if (target === "desktop") {
        const next = { ...current, gap: undefined };
        cms.setStyle(key, next.tablet || next.mobile ? next : undefined);
        return;
      }
      if (target === "tablet") {
        const tablet = { ...(current.tablet ?? {}), gap: undefined };
        cms.setStyle(key, { ...current, tablet: Object.keys(tablet).length ? tablet : undefined });
        return;
      }
      const mobile = { ...(current.mobile ?? {}), gap: undefined };
      cms.setStyle(key, { ...current, mobile: Object.keys(mobile).length ? mobile : undefined });
      return;
    }
    cms.setStyle(key, writeBreakpointStyle(current, target, { gap: value }));
  }

  if (!host) return null;

  return createPortal(
    <div className="pointer-events-none absolute inset-0 z-[70]" data-cms-gap-layer="">
      {handles.map((handle) => {
        const style = cms?.style(handle.key);
        const stored = gapFor(style, breakpoint);
        const active = activeKey === handle.key;
        const shown = live && active ? live : stored || "";
        return (
          <div key={handle.key} className="pointer-events-none absolute inset-x-0 flex justify-center" style={{ top: handle.top }}>
            <button
              type="button"
              data-cms-handle
              aria-label="Abstand zwischen Abschnitten ziehen"
              className={`pointer-events-auto group/gap flex h-11 w-[min(28rem,calc(100vw-2rem))] items-center justify-center ${
                active ? "opacity-100" : "opacity-25 hover:opacity-100 focus-visible:opacity-100"
              }`}
              style={{ touchAction: "none", cursor: "ns-resize" }}
              onDoubleClick={() => {
                writeGap(handle.key, undefined, breakpoint);
                cms?.setToast("Abstand zurückgesetzt.");
              }}
              onPointerEnter={() => setActiveKey(handle.key)}
              onPointerLeave={() => {
                if (!draggedRef.current) setActiveKey((current) => (current === handle.key ? "" : current));
              }}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.preventDefault();
                const startY = event.clientY;
                const startGap = Number.parseInt(stored || "", 10) || handle.measured || 48;
                draggedRef.current = false;
                setActiveKey(handle.key);
                let latest = startGap;
                const move = (next: PointerEvent) => {
                  const delta = next.clientY - startY;
                  if (Math.abs(delta) > 3) draggedRef.current = true;
                  latest = clampGap(startGap + delta);
                  setLive(`${latest}px`);
                  handle.next.style.setProperty("--cms-gap", `${latest}px`);
                  handle.next.dataset.cmsGapBefore = "true";
                  handle.prev.dataset.cmsGapAfter = "true";
                };
                const stop = () => {
                  window.removeEventListener("pointermove", move);
                  window.removeEventListener("pointerup", stop);
                  window.removeEventListener("pointercancel", stop);
                  draggedRef.current = false;
                  if (latest !== startGap) writeGap(handle.key, `${latest}px`, breakpoint);
                  setLive("");
                };
                window.addEventListener("pointermove", move);
                window.addEventListener("pointerup", stop);
                window.addEventListener("pointercancel", stop);
              }}
            >
              <span className="flex w-full items-center gap-2">
                <span className="h-px flex-1 bg-foreground/25" />
                {shown ? (
                  <span className="inline-flex min-h-7 items-center rounded-full border border-border bg-white px-2 text-[11px] text-foreground shadow-sm">
                    {shown}
                  </span>
                ) : null}
                <span className="h-1.5 w-8 rounded-full bg-foreground/70 shadow" />
                <span className="h-px flex-1 bg-foreground/25" />
              </span>
            </button>
          </div>
        );
      })}
    </div>,
    host,
  );
}
