export type CmsTextAlign = "left" | "center" | "right";
export type CmsObjectFit = "cover" | "contain";
export type CmsTextTransform = "none" | "uppercase" | "lowercase";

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
  opacity?: string;
  objectFit?: CmsObjectFit;
  objectPosition?: string;
  scale?: string;
  focusX?: string;
  focusY?: string;
};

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
  { label: "Standard", value: "" },
  { label: "Schmal", value: "20ch" },
  { label: "Mittel", value: "40ch" },
  { label: "Breit", value: "60ch" },
  { label: "Voll", value: "100%" },
] as const;

const allowedFonts = new Set<string>(FONT_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedSizes = new Set<string>(SIZE_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedWeights = new Set<string>(WEIGHT_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedAlign = new Set<string>(["left", "center", "right"]);
const allowedFits = new Set<string>(["cover", "contain"]);
const allowedPositions = new Set<string>(IMAGE_ALIGN_OPTIONS.map((item) => item.value));
const allowedLetter = new Set<string>(LETTER_SPACING_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedMaxWidth = new Set<string>(MAX_WIDTH_OPTIONS.map((item) => item.value).filter(Boolean));
const allowedTransform = new Set<string>(["none", "uppercase", "lowercase"]);

function cleanColor(value: string) {
  const v = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(v) || /^#[0-9a-fA-F]{3}$/.test(v)) return v;
  if (v === "inherit" || v === "currentColor") return v;
  return "";
}

function cleanLineHeight(value: string) {
  const v = value.trim();
  if (!v) return "";
  if (/^\d+(\.\d+)?$/.test(v)) return v;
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

export function sanitizeStyle(input: unknown): CmsStyle | null {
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

  return Object.keys(next).length > 0 ? next : null;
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
    opacity: style.opacity,
  };
}

export function imageStyleToCss(style: CmsStyle | undefined, fallbackPosition?: string): Record<string, string | undefined> {
  if (!style) {
    return { objectPosition: fallbackPosition, objectFit: "cover" };
  }
  const x = style.focusX ?? "50";
  const y = style.focusY ?? "50";
  const position = style.objectPosition || `${x}% ${y}%`;
  const scale = style.scale && Number(style.scale) > 1 ? style.scale : undefined;
  return {
    objectFit: style.objectFit || "cover",
    objectPosition: position,
    transform: scale ? `scale(${scale})` : undefined,
    transformOrigin: `${x}% ${y}%`,
    opacity: style.opacity,
  };
}
