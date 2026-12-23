import type { CmsRedirect } from "@/lib/cms/studio";

export function redirectWouldLoop(rules: CmsRedirect[], from: string, to: string) {
  if (!from || !to || from === to) return true;
  const map = new Map(rules.map((rule) => [rule.from, rule.to]));
  map.set(from, to);
  const seen = new Set<string>();
  let current = from;
  while (current) {
    if (seen.has(current)) return true;
    seen.add(current);
    current = map.get(current) ?? "";
    if (seen.size > 40) return true;
  }
  return false;
}
