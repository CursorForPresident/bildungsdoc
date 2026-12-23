"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { VIEWPORTS, frameSearch, isPreviewMode, viewportById, type PreviewMode } from "@/lib/cms/viewport";

function inCmsFrame() {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("cmsFrame") === "1";
}

export function ViewportCanvas({ children }: { children: React.ReactNode }) {
  const cms = useCmsOptional();
  const pathname = usePathname() || "/";
  const framed = useSyncExternalStore(
    () => () => {},
    inCmsFrame,
    () => false,
  );
  const [fit, setFit] = useState(1);

  useEffect(() => {
    if (!framed) return;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("cmsViewport");
    const spec = isPreviewMode(mode) && mode !== "off" ? viewportById(mode) : null;
    document.documentElement.dataset.cmsFrame = "1";
    document.documentElement.dataset.cmsTouch = spec?.touch ? "1" : "0";
    if (spec) cms?.setPreview(spec.id);
    return () => {
      delete document.documentElement.dataset.cmsFrame;
      delete document.documentElement.dataset.cmsTouch;
    };
  }, [cms, framed]);

  const spec = cms?.preview && cms.preview !== "off" ? viewportById(cms.preview) : null;

  useEffect(() => {
    if (!spec) return;
    const update = () => {
      const widthScale = (window.innerWidth - 32) / spec.width;
      const heightScale = (window.innerHeight - 140) / spec.height;
      setFit(Math.min(1, widthScale, heightScale));
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [spec]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; mode?: PreviewMode };
      if (data?.type === "cms-viewport" && isPreviewMode(data.mode)) cms?.setPreview(data.mode);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [cms]);

  const src = useMemo(() => {
    if (!spec || typeof window === "undefined") return "";
    return `${pathname}${frameSearch(spec.id, window.location.search)}`;
  }, [pathname, spec]);

  if (framed || !cms?.isAdmin || !spec) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[70] overflow-auto bg-neutral-200 px-4 pb-28 pt-20">
      <div className="mx-auto flex min-h-full flex-col items-center gap-3">
        <div className="flex flex-wrap justify-center gap-2">
          {VIEWPORTS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`rounded-full border px-3 py-1 text-sm ${cms.preview === item.id ? "border-primary bg-primary text-white" : "border-border bg-white"}`}
              onClick={() => cms.setPreview(item.id)}
            >
              {item.label}
            </button>
          ))}
          <button type="button" className="rounded-full border border-border bg-white px-3 py-1 text-sm" onClick={() => cms.setPreview("off")}>
            Volle Seite
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          Echter Viewport {spec.width}×{spec.height}
          {spec.touch ? " · Touch-Simulation" : ""} · CSS-Breakpoints wie auf dem Gerät
        </p>
        <div
          className="origin-top overflow-hidden rounded-[1.5rem] border border-neutral-400 bg-white shadow-lg"
          style={{ width: spec.width * fit, height: spec.height * fit }}
        >
          <iframe
            title={spec.label}
            src={src}
            width={spec.width}
            height={spec.height}
            className="block border-0 bg-white"
            style={{ width: spec.width, height: spec.height, transform: `scale(${fit})`, transformOrigin: "top left" }}
          />
        </div>
      </div>
    </div>
  );
}
