export const PREVIEW_MODES = ["off", "mobile", "ipad", "ipadLand", "laptop", "desktop"] as const;
export type PreviewMode = (typeof PREVIEW_MODES)[number];

export type CmsBreakpoint = "desktop" | "tablet" | "mobile";

export function isPreviewMode(value: string | null | undefined): value is PreviewMode {
  return PREVIEW_MODES.includes(value as PreviewMode);
}

export function breakpointFromWidth(width: number): CmsBreakpoint {
  if (width <= 767) return "mobile";
  if (width <= 1024) return "tablet";
  return "desktop";
}

export function breakpointFromPreview(mode: PreviewMode, fallbackWidth = 1280): CmsBreakpoint {
  if (mode === "mobile") return "mobile";
  if (mode === "ipad" || mode === "ipadLand") return "tablet";
  if (mode === "laptop" || mode === "desktop") return "desktop";
  return breakpointFromWidth(fallbackWidth);
}
