"use client";

import { LINE_HEIGHT_TOKENS, MAX_WIDTH_OPTIONS, PADDING_TOKENS, PARAGRAPH_GAP_TOKENS, SPACE_TOKENS, type CmsStyle } from "@/lib/cms/styles";

type SpaceKey =
  | "paddingTop"
  | "paddingBottom"
  | "marginTop"
  | "marginBottom"
  | "paddingTopMobile"
  | "paddingBottomMobile"
  | "marginTopMobile"
  | "marginBottomMobile";

const FIELDS: Array<{ key: SpaceKey; label: string; padding: boolean }> = [
  { key: "paddingTop", label: "Innen oben", padding: true },
  { key: "paddingBottom", label: "Innen unten", padding: true },
  { key: "marginTop", label: "Außen oben", padding: false },
  { key: "marginBottom", label: "Außen unten", padding: false },
];

function tokenIndex(tokens: readonly string[], value: string | undefined, fallback: string) {
  const index = tokens.indexOf(value || fallback);
  return index >= 0 ? index : 0;
}

export function SpacingSlider({
  value,
  onChange,
}: {
  value: CmsStyle;
  onChange: (next: CmsStyle) => void;
}) {
  function setSpace(key: SpaceKey, tokens: readonly string[], index: number, padding: boolean) {
    const token = tokens[Math.max(0, Math.min(tokens.length - 1, index))] ?? tokens[0];
    if (!token) return;
    onChange({ ...value, [key]: !padding && token === "0px" ? undefined : token });
  }

  return (
    <div className="rounded-3xl border border-border p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs tracking-[0.14em] text-muted-foreground">ABSTAND & SATZ</p>
        <button
          type="button"
          className="rounded-full border border-border px-3 py-1 text-xs"
          onClick={() =>
            onChange({
              ...value,
              paddingTop: undefined,
              paddingBottom: undefined,
              marginTop: undefined,
              marginBottom: undefined,
              paddingTopMobile: undefined,
              paddingBottomMobile: undefined,
              marginTopMobile: undefined,
              marginBottomMobile: undefined,
              lineHeight: undefined,
              paragraphGap: undefined,
              maxWidth: undefined,
            })
          }
        >
          Zurücksetzen
        </button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Innenabstand startet bei 4 Pixel, damit Bereiche nicht zusammenfallen. Werte rasten auf Design-Tokens.
      </p>
      <div className="mt-3 grid gap-4">
        <label className="grid gap-1 text-xs">
          Zeilenhöhe {value.lineHeight || "Standard"}
          <input
            type="range"
            min={0}
            max={LINE_HEIGHT_TOKENS.length - 1}
            step={1}
            value={tokenIndex(LINE_HEIGHT_TOKENS, value.lineHeight, "1.45")}
            onChange={(event) => onChange({ ...value, lineHeight: LINE_HEIGHT_TOKENS[Number(event.target.value)] })}
          />
        </label>
        <label className="grid gap-1 text-xs">
          Absatzabstand {value.paragraphGap || "Standard"}
          <input
            type="range"
            min={0}
            max={PARAGRAPH_GAP_TOKENS.length - 1}
            step={1}
            value={tokenIndex(PARAGRAPH_GAP_TOKENS, value.paragraphGap, "8px")}
            onChange={(event) => onChange({ ...value, paragraphGap: PARAGRAPH_GAP_TOKENS[Number(event.target.value)] })}
          />
        </label>
        <label className="grid gap-1 text-xs">
          Maximale Breite
          <select
            value={value.maxWidth ?? ""}
            onChange={(event) => onChange({ ...value, maxWidth: event.target.value || undefined })}
            className="min-h-10 rounded-xl border border-border bg-secondary px-2 text-sm"
          >
            {MAX_WIDTH_OPTIONS.map((option) => (
              <option key={option.label} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {FIELDS.map((field) => {
          const tokens = field.padding ? PADDING_TOKENS : SPACE_TOKENS;
          const fallback = field.padding ? "4px" : "0px";
          const mobileKey = `${field.key}Mobile` as SpaceKey;
          return (
            <div key={field.key} className="grid gap-2">
              <label className="grid gap-1 text-xs">
                Desktop {field.label}: {value[field.key] || fallback}
                <input
                  type="range"
                  min={0}
                  max={tokens.length - 1}
                  step={1}
                  value={tokenIndex(tokens, value[field.key], fallback)}
                  onChange={(event) => setSpace(field.key, tokens, Number(event.target.value), field.padding)}
                />
              </label>
              <label className="grid gap-1 text-xs">
                Mobil {field.label}: {value[mobileKey] || value[field.key] || fallback}
                <input
                  type="range"
                  min={0}
                  max={tokens.length - 1}
                  step={1}
                  value={tokenIndex(tokens, value[mobileKey] || value[field.key], fallback)}
                  onChange={(event) => setSpace(mobileKey, tokens, Number(event.target.value), field.padding)}
                />
              </label>
            </div>
          );
        })}
      </div>
    </div>
  );
}
