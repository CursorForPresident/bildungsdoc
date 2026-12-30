import type { CmsBreakpoint } from "@/lib/cms/preview-mode";

export type CmsTextAlign = "left" | "center" | "right" | "justify";
export type CmsObjectFit = "cover" | "contain";
export type CmsTextTransform = "none" | "uppercase" | "lowercase";
export type CmsRotate = "0" | "90" | "180" | "270";

export type CmsStyle = {
  fontFamily?: string;
  fontSize?: string;
  fontWeight?: string;
  lineHeight?: string;
  letterSpacing?: string;
  color?: string;
  textAlign?: CmsTextAlign;
  textTransform?: CmsTextTransform;
  maxWidth?: string;
  width?: string;
  height?: string;
  opacity?: string;
  objectFit?: CmsObjectFit;
  objectPosition?: string;
  scale?: string;
  focusX?: string;
  focusY?: string;
  rotate?: CmsRotate;
  cropL?: string;
  cropT?: string;
  cropR?: string;
  cropB?: string;
  aspectLock?: string;
  paragraphGap?: string;
  gap?: string;
  lineClamp?: string;
  borderRadius?: string;
  minHeight?: string;
  maxHeight?: string;
  paddingTop?: string;
  paddingBottom?: string;
  marginTop?: string;
  marginBottom?: string;
  paddingTopMobile?: string;
  paddingBottomMobile?: string;
  marginTopMobile?: string;
  marginBottomMobile?: string;
  tablet?: CmsStyle;
  mobile?: CmsStyle;
};

export const SPACE_TOKENS = ["0px", "4px", "8px", "12px", "16px", "24px", "32px", "48px", "64px", "96px"] as const;
export const GAP_TOKENS = ["0px", "8px", "16px", "24px", "32px", "48px", "64px", "96px", "128px", "160px", "192px", "224px"] as const;
export const PADDING_TOKENS = ["4px", "8px", "12px", "16px", "24px", "32px", "48px", "64px", "96px"] as const;
export const RADIUS_TOKENS = ["0px", "8px", "16px", "24px", "999px"] as const;
export const LINE_HEIGHT_TOKENS = ["1.15", "1.25", "1.35", "1.45", "1.55", "1.7", "1.85"] as const;
export const PARAGRAPH_GAP_TOKENS = ["4px", "8px", "12px", "16px", "24px", "32px"] as const;

export const FONT_OPTIONS = [
  { label: "Standard", value: "" },
  { label: "Sans (Inter)", value: "var(--font-inter), ui-sans-serif, system-ui, sans-serif" },
  { label: "Serif (Newsreader)", value: "var(--font-newsreader), ui-serif, Georgia, serif" },
  { label: "Georgia", value: "Georgia, 'Times New Roman', serif" },
  { label: "System", value: "system-ui, -apple-system, sans-serif" },
] as const;

export const SIZE_OPTIONS = [
  { label: "Standard", value: "" },
  { label: "XS", value: "0.75rem" },
  { label: "S", value: "0.875rem" },
  { label: "M", value: "1rem" },
  { label: "L", value: "1.125rem" },
  { label: "XL", value: "1.25rem" },
  { label: "2XL", value: "1.5rem" },
  { label: "3XL", value: "1.875rem" },
  { label: "4XL", value: "2.25rem" },
  { label: "5XL", value: "3rem" },
  { label: "Display", value: "clamp(2.2rem, 6vw, 4.5rem)" },
] as const;

export const WEIGHT_OPTIONS = [
  { label: "Standard", value: "" },
  { label: "Normal", value: "400" },
  { label: "Medium", value: "500" },
  { label: "Semibold", value: "600" },
  { label: "Bold", value: "700" },
] as const;

export const IMAGE_ALIGN_OPTIONS = [
  { label: "Mitte", value: "50% 50%" },
  { label: "Oben", value: "50% 0%" },
  { label: "Unten", value: "50% 100%" },
  { label: "Links", value: "0% 50%" },
  { label: "Rechts", value: "100% 50%" },
  { label: "Oben links", value: "0% 0%" },
  { label: "Oben rechts", value: "100% 0%" },
  { label: "Unten links", value: "0% 100%" },
  { label: "Unten rechts", value: "100% 100%" },
] as const;

export const LETTER_SPACING_OPTIONS = [
  { label: "Standard", value: "" },
  { label: "Eng", value: "-0.03em" },
  { label: "Normal", value: "normal" },
  { label: "Weit", value: "0.04em" },
  { label: "Sehr weit", value: "0.12em" },
] as const;

export const MAX_WIDTH_OPTIONS = [
  { label: "Voll (Standard)", value: "100%" },
  { label: "Schmal", value: "20ch" },
  { label: "Mittel", value: "40ch" },
  { label: "Breit", value: "60ch" },
  { label: "Inhalt", value: "" },
] as const;

const allowedFonts = new Set<string>(FONT_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedSizes = new Set<string>(SIZE_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedWeights = new Set<string>(WEIGHT_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedAlign = new Set<string>(["left", "center", "right", "justify"]);
const allowedFits = new Set<string>(["cover", "contain"]);
const allowedPositions = new Set<string>(IMAGE_ALIGN_OPTIONS.map((item) => item.value));
const allowedLetter = new Set<string>(LETTER_SPACING_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedMaxWidth = new Set<string>(MAX_WIDTH_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedTransform = new Set<string>(["none", "uppercase", "lowercase"]);
const allowedSpace = new Set<string>(SPACE_TOKENS);
const allowedPadding = new Set<string>(PADDING_TOKENS);
const allowedRotate = new Set<string>(["0", "90", "180", "270"]);
const allowedLine = new Set<string>(LINE_HEIGHT_TOKENS);
const allowedGap = new Set<string>(PARAGRAPH_GAP_TOKENS);
const allowedSectionGap = new Set<string>(GAP_TOKENS);
const allowedRadius = new Set<string>(RADIUS_TOKENS);
const allowedSpacePx = /^(?:[0-9]|[1-9][0-9]|[12][0-9]{2}|3[0-1][0-9]|320)px$/;

function cleanColor(value: string) {
  const v = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(v) || /^#[0-9a-fA-F]{3}$/.test(v)) return v;
  if (v === "inherit" || v === "currentColor") return v;
  return "";
}

function cleanLineHeight(value: string) {
  const v = value.trim();
  if (!v) return "";
  if (allowedLine.has(v)) return v;
  if (/^\d+(\.\d+)?$/.test(v)) {
    const n = Number(v);
    if (n >= 1.1 && n <= 2.2) return String(Math.round(n * 100) / 100);
  }
  if (/^\d+(\.\d+)?(rem|em|px)$/.test(v)) return v;
  return "";
}

function cleanLetterSpacing(value: string) {
  const v = value.trim();
  if (!v) return "";
  if (/^-?\d+(\.\d+)?(rem|em|px)$/.test(v)) return v;
  if (v === "normal") return v;
  return "";
}

function cleanPercent(value: string) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  return String(Math.min(100, Math.max(0, Math.round(n))));
}

function cleanScale(value: string) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  const clamped = Math.min(2.5, Math.max(1, Math.round(n * 100) / 100));
  return String(clamped);
}

function cleanBoxSize(value: string) {
  const v = value.trim();
  const px = v.match(/^(\d{2,4})px$/);
  if (px) {
    const n = Number(px[1]);
    if (n >= 24 && n <= 2400) return `${n}px`;
  }
  const pct = v.match(/^(\d{1,3}(?:\.\d+)?)%$/);
  if (pct) {
    const n = Number(pct[1]);
    if (n >= 8 && n <= 100) return `${Math.round(n * 10) / 10}%`;
  }
  return "";
}

function cleanGapPx(value: string) {
  const match = value.trim().match(/^(\d{1,3})px$/);
  if (!match) return "";
  const n = Number(match[1]);
  if (n < 0 || n > 320) return "";
  return `${n}px`;
}

function sanitizeStyleBase(input: unknown, nested: boolean): CmsStyle | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const raw = input as Record<string, unknown>;
  const next: CmsStyle = {};

  if (typeof raw.fontFamily === "string" && allowedFonts.has(raw.fontFamily)) next.fontFamily = raw.fontFamily;
  if (typeof raw.fontSize === "string" && allowedSizes.has(raw.fontSize)) next.fontSize = raw.fontSize;
  if (typeof raw.fontWeight === "string" && allowedWeights.has(raw.fontWeight)) next.fontWeight = raw.fontWeight;
  if (typeof raw.lineHeight === "string") {
    const lineHeight = cleanLineHeight(raw.lineHeight);
    if (lineHeight) next.lineHeight = lineHeight;
  }
  if (typeof raw.letterSpacing === "string") {
    const letterSpacing = allowedLetter.has(raw.letterSpacing)
      ? raw.letterSpacing
      : cleanLetterSpacing(raw.letterSpacing);
    if (letterSpacing) next.letterSpacing = letterSpacing;
  }
  if (typeof raw.color === "string") {
    const color = cleanColor(raw.color);
    if (color) next.color = color;
  }
  if (typeof raw.textAlign === "string" && allowedAlign.has(raw.textAlign)) {
    next.textAlign = raw.textAlign as CmsTextAlign;
  }
  if (typeof raw.textTransform === "string" && allowedTransform.has(raw.textTransform)) {
    next.textTransform = raw.textTransform as CmsTextTransform;
  }
  if (typeof raw.maxWidth === "string" && allowedMaxWidth.has(raw.maxWidth)) {
    next.maxWidth = raw.maxWidth;
  }
  if (typeof raw.width === "string") {
    const width = cleanBoxSize(raw.width);
    if (width) next.width = width;
  }
  if (typeof raw.height === "string") {
    const height = cleanBoxSize(raw.height);
    if (height) next.height = height;
  }
  if (typeof raw.opacity === "string") {
    const opacity = Number(raw.opacity);
    if (Number.isFinite(opacity) && opacity >= 0.2 && opacity <= 1) {
      next.opacity = String(Math.round(opacity * 100) / 100);
    }
  }
  if (typeof raw.objectFit === "string" && allowedFits.has(raw.objectFit)) {
    next.objectFit = raw.objectFit as CmsObjectFit;
  }
  if (typeof raw.objectPosition === "string" && allowedPositions.has(raw.objectPosition)) {
    next.objectPosition = raw.objectPosition;
  }
  if (typeof raw.scale === "string") {
    const scale = cleanScale(raw.scale);
    if (scale && scale !== "1") next.scale = scale;
  }
  if (typeof raw.focusX === "string") {
    const focusX = cleanPercent(raw.focusX);
    if (focusX) next.focusX = focusX;
  }
  if (typeof raw.focusY === "string") {
    const focusY = cleanPercent(raw.focusY);
    if (focusY) next.focusY = focusY;
  }
  if (typeof raw.rotate === "string" && allowedRotate.has(raw.rotate) && raw.rotate !== "0") {
    next.rotate = raw.rotate as CmsRotate;
  }
  for (const key of ["cropL", "cropT", "cropR", "cropB"] as const) {
    if (typeof raw[key] === "string") {
      const crop = cleanPercent(raw[key]);
      if (crop && crop !== "0") next[key] = crop;
    }
  }
  if (raw.aspectLock === "1" || raw.aspectLock === true) next.aspectLock = "1";
  if (typeof raw.paragraphGap === "string" && allowedGap.has(raw.paragraphGap)) {
    next.paragraphGap = raw.paragraphGap;
  }
  if (typeof raw.gap === "string") {
    const gap = allowedSectionGap.has(raw.gap) ? raw.gap : cleanGapPx(raw.gap);
    if (gap) next.gap = gap;
  }
  if (typeof raw.lineClamp === "string" && /^(none|[2-6])$/.test(raw.lineClamp)) {
    next.lineClamp = raw.lineClamp;
  }
  if (typeof raw.borderRadius === "string" && allowedRadius.has(raw.borderRadius)) {
    next.borderRadius = raw.borderRadius;
  }
  for (const key of ["minHeight", "maxHeight"] as const) {
    const value = raw[key];
    if (typeof value !== "string") continue;
    const match = value.trim().match(/^(\d{2,4})px$/);
    if (!match) continue;
    const px = Number(match[1]);
    if (px >= 64 && px <= 1600) next[key] = `${px}px`;
  }

  const spaceKeys = [
    "paddingTop",
    "paddingBottom",
    "marginTop",
    "marginBottom",
    "paddingTopMobile",
    "paddingBottomMobile",
    "marginTopMobile",
    "marginBottomMobile",
  ] as const;
  for (const key of spaceKeys) {
    const value = raw[key];
    if (typeof value !== "string") continue;
    const padding = key.toLowerCase().includes("padding");
    if (padding && (allowedPadding.has(value) || allowedSpacePx.test(value))) next[key] = value;
    else if (!padding && (allowedSpace.has(value) || allowedSpacePx.test(value))) next[key] = value;
  }

  if (!nested) {
    const tablet = sanitizeStyleBase(raw.tablet, true);
    const mobile = sanitizeStyleBase(raw.mobile, true);
    if (tablet) next.tablet = tablet;
    if (mobile) next.mobile = mobile;
  }

  return Object.keys(next).length > 0 ? next : null;
}

export function sanitizeStyle(input: unknown): CmsStyle | null {
  return sanitizeStyleBase(input, false);
}

export function snapSpace(px: number) {
  const tokens = SPACE_TOKENS.map((item) => Number.parseInt(item, 10));
  let best = tokens[0] ?? 0;
  for (const token of tokens) {
    if (Math.abs(token - px) < Math.abs(best - px)) best = token;
  }
  return `${best}px`;
}

export function snapGap(px: number) {
  const tokens = GAP_TOKENS.map((item) => Number.parseInt(item, 10));
  let best = tokens[0] ?? 0;
  for (const token of tokens) {
    if (Math.abs(token - px) < Math.abs(best - px)) best = token;
  }
  return `${best}px`;
}

export function gapTokenIndex(value: string | undefined, fallback = "48px") {
  const index = GAP_TOKENS.indexOf((value || fallback) as (typeof GAP_TOKENS)[number]);
  return index >= 0 ? index : GAP_TOKENS.indexOf("48px");
}

export function resolveStyle(style: CmsStyle | undefined, breakpoint: CmsBreakpoint): CmsStyle | undefined {
  if (!style) return undefined;
  const { tablet, mobile, ...base } = style;
  if (breakpoint === "tablet") return { ...base, ...tablet };
  if (breakpoint === "mobile") return { ...base, ...tablet, ...mobile };
  return { ...base, tablet, mobile };
}

export function writeBreakpointStyle(current: CmsStyle | undefined, breakpoint: CmsBreakpoint, patch: CmsStyle): CmsStyle {
  const base = current ?? {};
  if (breakpoint === "desktop") {
    const { tablet, mobile } = base;
    return { ...base, ...patch, tablet, mobile };
  }
  if (breakpoint === "tablet") return { ...base, tablet: { ...(base.tablet ?? {}), ...patch } };
  return { ...base, mobile: { ...(base.mobile ?? {}), ...patch } };
}

export function hasSpacing(style: CmsStyle | undefined) {
  if (!style) return false;
  return Boolean(
    style.paddingTop ||
      style.paddingBottom ||
      style.marginTop ||
      style.marginBottom ||
      style.paddingTopMobile ||
      style.paddingBottomMobile ||
      style.marginTopMobile ||
      style.marginBottomMobile ||
      style.paragraphGap ||
      style.gap ||
      style.tablet?.gap ||
      style.mobile?.gap,
  );
}

export function styleToCss(style: CmsStyle | undefined): Record<string, string | undefined> {
  if (!style) return {};
  return {
    fontFamily: style.fontFamily,
    fontSize: style.fontSize,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
    color: style.color,
    textAlign: style.textAlign,
    textTransform: style.textTransform,
    maxWidth: style.maxWidth,
    width: style.width,
    height: style.height,
    opacity: style.opacity,
    paddingTop: style.paddingTop,
    paddingBottom: style.paddingBottom,
    minHeight: style.minHeight,
    maxHeight: style.maxHeight,
    borderRadius: style.borderRadius,
    marginTop: style.marginTop,
    marginBottom: style.paragraphGap || style.marginBottom,
    ["--cms-pt" as string]: style.paddingTop,
    ["--cms-pb" as string]: style.paddingBottom,
    ["--cms-mt" as string]: style.marginTop,
    ["--cms-mb" as string]: style.marginBottom,
    ["--cms-pt-m" as string]: style.paddingTopMobile || style.paddingTop,
    ["--cms-pb-m" as string]: style.paddingBottomMobile || style.paddingBottom,
    ["--cms-mt-m" as string]: style.marginTopMobile || style.marginTop,
    ["--cms-mb-m" as string]: style.marginBottomMobile || style.marginBottom,
  };
}

export function imageStyleToCss(style: CmsStyle | undefined, fallbackPosition?: string): Record<string, string | undefined> {
  if (!style) {
    return { objectPosition: fallbackPosition, objectFit: "cover" };
  }
  const x = style.focusX ?? "50";
  const y = style.focusY ?? "50";
  const position = style.objectPosition || `${x}% ${y}%`;
  const scale = style.scale && Number(style.scale) > 1 ? Number(style.scale) : 1;
  const rotate = style.rotate && style.rotate !== "0" ? Number(style.rotate) : 0;
  const cropT = Number(style.cropT ?? "0");
  const cropR = Number(style.cropR ?? "0");
  const cropB = Number(style.cropB ?? "0");
  const cropL = Number(style.cropL ?? "0");
  const transforms = [
    rotate ? `rotate(${rotate}deg)` : "",
    scale > 1 ? `scale(${scale})` : "",
  ].filter(Boolean);
  return {
    objectFit: style.objectFit || "cover",
    objectPosition: position,
    transform: transforms.length > 0 ? transforms.join(" ") : undefined,
    transformOrigin: `${x}% ${y}%`,
    clipPath: cropT || cropR || cropB || cropL ? `inset(${cropT}% ${cropR}% ${cropB}% ${cropL}%)` : undefined,
    opacity: style.opacity,
  };
}

export function imageFrameToCss(style: CmsStyle | undefined): Record<string, string | undefined> {
  if (!style?.width && !style?.height) return {};
  return {
    width: style.width,
    height: style.height,
    maxWidth: "100%",
  };
}
