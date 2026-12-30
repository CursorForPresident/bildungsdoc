import { AUTOSAVE_RETENTION_MS } from "@/lib/cms/constants";

export function isWithinRetention(savedAt: string, now = Date.now()) {
  const stamp = Date.parse(savedAt);
  if (!Number.isFinite(stamp)) return false;
  return now - stamp <= AUTOSAVE_RETENTION_MS;
}

export function keepRetained<T extends { savedAt: string }>(items: T[], limit: number, now = Date.now()) {
  return items.filter((item) => isWithinRetention(item.savedAt, now)).slice(0, limit);
}
