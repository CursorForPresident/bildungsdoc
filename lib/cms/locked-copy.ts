export const VISA_COST_KEY = "usaClassic.individual.0";
export const VISA_COST_TEXT = "<strong>Kosten fürs J1-Visum:</strong> ca. 350 €";

export function lockPinnedCopy(key: string, value: string) {
  if (key === VISA_COST_KEY || /kosten fürs (j1-)?visum/i.test(value)) {
    return VISA_COST_TEXT;
  }
  if (/ca\.\s*450\s*€/i.test(value) && /visum/i.test(value)) {
    return value.replace(/ca\.\s*450\s*€/gi, "ca. 350 €");
  }
  return value;
}

export function withPinnedTexts(texts: Record<string, string>) {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(texts)) {
    out[key] = lockPinnedCopy(key, value);
  }
  out[VISA_COST_KEY] = VISA_COST_TEXT;
  return out;
}
