import type { PreviewMode } from "@/lib/cms/preview-mode";
import type { CmsBreakpoint } from "@/lib/cms/preview-mode";

export { PREVIEW_MODES, isPreviewMode, type PreviewMode } from "@/lib/cms/preview-mode";
export type { CmsBreakpoint } from "@/lib/cms/preview-mode";

export type ViewportSpec = {
  id: Exclude<PreviewMode, "off">;
  label: string;
  width: number;
  height: number;
  breakpoint: CmsBreakpoint;
  touch: boolean;
};

export const VIEWPORTS: ViewportSpec[] = [
  { id: "mobile", label: "Mobile 390×844", width: 390, height: 844, breakpoint: "mobile", touch: true },
  { id: "ipad", label: "iPad 768×1024", width: 768, height: 1024, breakpoint: "tablet", touch: true },
  { id: "ipadLand", label: "iPad quer 1024×768", width: 1024, height: 768, breakpoint: "tablet", touch: true },
  { id: "laptop", label: "Laptop 1366×768", width: 1366, height: 768, breakpoint: "desktop", touch: false },
  { id: "desktop", label: "Desktop 1920×1080", width: 1920, height: 1080, breakpoint: "desktop", touch: false },
];

export function viewportById(id: PreviewMode): ViewportSpec | null {
  if (id === "off") return null;
  return VIEWPORTS.find((item) => item.id === id) ?? null;
}

export { breakpointFromPreview, breakpointFromWidth } from "@/lib/cms/preview-mode";

export function frameSearch(mode: Exclude<PreviewMode, "off">, currentSearch = "") {
  const params = new URLSearchParams(currentSearch.startsWith("?") ? currentSearch.slice(1) : currentSearch);
  params.set("cmsFrame", "1");
  params.set("cmsViewport", mode);
  params.delete("bearbeiten");
  const query = params.toString();
  return query ? `?${query}` : "";
}
