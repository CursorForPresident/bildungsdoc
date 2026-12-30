"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useCmsOptional } from "@/components/cms/content-provider";
import { pageIdFromPath } from "@/lib/cms/page-blocks";
import { breakpointFromPreview, breakpointFromWidth } from "@/lib/cms/preview-mode";
import { resolveStyle } from "@/lib/cms/styles";

const SectionGapsEditor = dynamic(() => import("@/components/cms/section-gaps-editor").then((mod) => mod.SectionGapsEditor), {
  ssr: false,
});

export type GapPair = {
  key: string;
  prev: HTMLElement;
  next: HTMLElement;
};

function slugPart(value: string, fallback: string) {
  const clean = value
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return clean || fallback;
}

function nodeId(node: HTMLElement, index: number) {
  return slugPart(node.dataset.cmsSection || node.dataset.cmsBlock || node.id || node.getAttribute("aria-label") || "", `s${index}`);
}

export function collectGapPairs(pageId: string): GapPair[] {
  const main = document.querySelector("main#inhalt");
  if (!(main instanceof HTMLElement)) return [];
  const sections = Array.from(main.children).filter((node): node is HTMLElement => node instanceof HTMLElement);
  const pairs: GapPair[] = [];
  for (let index = 0; index < sections.length - 1; index += 1) {
    const prev = sections[index];
    const next = sections[index + 1];
    if (!prev || !next) continue;
    pairs.push({
      key: `gap.${pageId}.${nodeId(prev, index)}.${nodeId(next, index + 1)}`,
      prev,
      next,
    });
  }
  const blocks = Array.from(main.querySelectorAll<HTMLElement>("[data-cms-block]"));
  for (let index = 0; index < blocks.length - 1; index += 1) {
    const prev = blocks[index];
    const next = blocks[index + 1];
    if (!prev || !next) continue;
    pairs.push({
      key: `gap.${pageId}.block.${nodeId(prev, index)}.${nodeId(next, index + 1)}`,
      prev,
      next,
    });
  }
  return pairs;
}

function clearGapMarks(main: HTMLElement) {
  main.querySelectorAll<HTMLElement>("[data-cms-gap-after], [data-cms-gap-before]").forEach((node) => {
    delete node.dataset.cmsGapAfter;
    delete node.dataset.cmsGapBefore;
    node.style.removeProperty("--cms-gap");
  });
}

export function applyStoredGaps(pageId: string, readGap: (key: string) => string | undefined) {
  const main = document.querySelector("main#inhalt");
  if (!(main instanceof HTMLElement)) return;
  clearGapMarks(main);
  for (const pair of collectGapPairs(pageId)) {
    const gap = readGap(pair.key);
    if (!gap) continue;
    pair.prev.dataset.cmsGapAfter = "true";
    pair.next.dataset.cmsGapBefore = "true";
    pair.next.style.setProperty("--cms-gap", gap);
  }
}

export function SectionGaps() {
  const cms = useCmsOptional();
  const pathname = usePathname() || "/";
  const pageId = pageIdFromPath(pathname);

  useEffect(() => {
    const apply = () => {
      const width = window.innerWidth;
      const breakpoint =
        cms?.preview && cms.preview !== "off" ? breakpointFromPreview(cms.preview, width) : breakpointFromWidth(width);
      applyStoredGaps(pageId, (key) => resolveStyle(cms?.style(key), breakpoint)?.gap);
    };
    apply();
    const main = document.querySelector("main#inhalt");
    const observer = main ? new MutationObserver(apply) : null;
    if (main && observer) observer.observe(main, { childList: true, subtree: true });
    window.addEventListener("resize", apply);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", apply);
      const node = document.querySelector("main#inhalt");
      if (node instanceof HTMLElement) clearGapMarks(node);
    };
  }, [cms, cms?.overrides.styles, cms?.preview, pageId]);

  if (!cms?.editMode) return null;
  return <SectionGapsEditor pageId={pageId} />;
}
