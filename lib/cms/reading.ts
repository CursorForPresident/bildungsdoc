export function readingTimeMinutes(text: string) {
  const words = text
    .replace(/<[^>]*>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function slugifyHeading(text: string) {
  return text
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export type TocItem = { id: string; text: string };

export function tocFromHeadings(headings: string[]): TocItem[] {
  const seen = new Map<string, number>();
  const items: TocItem[] = [];
  for (const heading of headings) {
    const text = heading.trim();
    if (!text) continue;
    const base = slugifyHeading(text) || "abschnitt";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    items.push({ id: count === 0 ? base : `${base}-${count + 1}`, text });
  }
  return items;
}
