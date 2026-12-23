export type DiffLine = { kind: "same" | "add" | "remove"; text: string };

export function diffJson(before: unknown, after: unknown): DiffLine[] {
  const left = JSON.stringify(before, null, 2).split("\n");
  const right = JSON.stringify(after, null, 2).split("\n");
  const lines: DiffLine[] = [];
  const max = Math.max(left.length, right.length);
  for (let index = 0; index < max; index += 1) {
    const a = left[index];
    const b = right[index];
    if (a === b) {
      if (a !== undefined) lines.push({ kind: "same", text: a });
      continue;
    }
    if (a !== undefined) lines.push({ kind: "remove", text: a });
    if (b !== undefined) lines.push({ kind: "add", text: b });
  }
  return lines.slice(0, 400);
}

export function summarizeOverrides(input: { texts?: object; pages?: object; sitePages?: unknown[] }) {
  return {
    texts: Object.keys(input.texts ?? {}).length,
    pages: Object.keys(input.pages ?? {}).length,
    sitePages: Array.isArray(input.sitePages) ? input.sitePages.length : 0,
  };
}
