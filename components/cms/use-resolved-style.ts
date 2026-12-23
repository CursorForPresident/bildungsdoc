"use client";

import { useEffect, useState } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { resolveStyle, type CmsStyle } from "@/lib/cms/styles";
import { breakpointFromPreview, breakpointFromWidth, type CmsBreakpoint } from "@/lib/cms/preview-mode";

export function useResolvedCmsStyle(key: string): CmsStyle | undefined {
  const cms = useCmsOptional();
  const raw = cms?.style(key);
  const [width, setWidth] = useState(1280);

  useEffect(() => {
    let frame = 0;
    const update = () => setWidth(window.innerWidth);
    const onResize = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };
    update();
    window.addEventListener("resize", onResize);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const breakpoint: CmsBreakpoint =
    cms?.preview && cms.preview !== "off" ? breakpointFromPreview(cms.preview, width) : breakpointFromWidth(width);
  return resolveStyle(raw, breakpoint);
}
