export const VISA_COST_KEY = "usaClassic.individual.0";
export const VISA_COST_TEXT = "<strong>Kosten fürs J1-Visum:</strong> ca. 350 €";
export const PILLAR_MORE_TEXT = "Was das mit dir macht.";
const PILLAR_MORE_KEY = /^home\.pillars\.\d+\.more$/;

export function lockPinnedCopy(key: string, value: string) {
  if (key === VISA_COST_KEY || /kosten fürs (j1-)?visum/i.test(value)) {
    return VISA_COST_TEXT;
  }
  if (/ca\.\s*450\s*€/i.test(value) && /visum/i.test(value)) {
    return value.replace(/ca\.\s*450\s*€/gi, "ca. 350 €");
  }
  if (PILLAR_MORE_KEY.test(key) && /^Was das mit dir macht\.?$/i.test(value.replace(/<[^>]*>/g, "").trim())) {
    return PILLAR_MORE_TEXT;
  }
  return value;
}

export function withPinnedTexts(texts: Record<string, string>) {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(texts)) {
    if (!key || key === "__proto__" || key === "prototype" || key === "constructor") continue;
    out[key] = lockPinnedCopy(key, value);
  }
  out[VISA_COST_KEY] = VISA_COST_TEXT;
  for (const key of Object.keys(out)) {
    if (PILLAR_MORE_KEY.test(key)) out[key] = lockPinnedCopy(key, out[key]);
  }
  return out;
}
