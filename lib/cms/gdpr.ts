const EMBED = /(youtube\.com|youtu\.be|youtube-nocookie\.com|openstreetmap\.org|google\.com\/maps|maps\.google|vimeo\.com|facebook\.com|instagram\.com)/i;

export function findEmbeds(value: string) {
  const hits = value.match(new RegExp(EMBED, "gi")) ?? [];
  return [...new Set(hits.map((item) => item.toLowerCase()))];
}

export function textHasUnapprovedEmbed(value: string, approved: string[]) {
  const found = findEmbeds(value);
  if (found.length === 0) return false;
  const allow = new Set(approved.map((item) => item.toLowerCase()));
  return found.some((item) => ![...allow].some((ok) => item.includes(ok) || ok.includes(item)));
}

export function collectUnapprovedEmbeds(values: string[], approved: string[]) {
  const out: string[] = [];
  for (const value of values) {
    if (textHasUnapprovedEmbed(value, approved)) {
      for (const hit of findEmbeds(value)) {
        if (!out.includes(hit)) out.push(hit);
      }
    }
  }
  return out;
}
