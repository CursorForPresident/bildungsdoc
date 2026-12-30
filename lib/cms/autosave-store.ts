import { ADMIN_AUTOSAVE_LIMIT, AUTOSAVE_CHECKPOINT_MS } from "@/lib/cms/constants";
import { keepRetained } from "@/lib/cms/retention";
import { sanitizeOverrides, type CmsOverrides } from "@/lib/cms/store";
import { summarizeOverrides } from "@/lib/cms/diff";
import { readCmsJson, writeCmsJson } from "@/lib/durable-json";

export type CmsAutosave = {
  id: string;
  savedAt: string;
  label: string;
  summary: { texts: number; pages: number; sitePages: number };
  snapshot: CmsOverrides;
};

type AutosaveFile = { items: CmsAutosave[] };

function newAutosaveId() {
  return `a${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 40);
}

function normalizeItem(item: CmsAutosave): CmsAutosave {
  return {
    id: item.id.slice(0, 40),
    savedAt: typeof item.savedAt === "string" ? item.savedAt : "",
    label: typeof item.label === "string" ? item.label.slice(0, 80) : "Automatisch gespeichert",
    summary: item.summary ?? summarizeOverrides(item.snapshot),
    snapshot: sanitizeOverrides(item.snapshot),
  };
}

export async function readAutosaves(): Promise<CmsAutosave[]> {
  const parsed = await readCmsJson<AutosaveFile>("autosaves.json");
  if (!parsed || !Array.isArray(parsed.items)) return [];
  return keepRetained(
    parsed.items.filter((item) => item && typeof item.id === "string" && item.snapshot).map(normalizeItem),
    ADMIN_AUTOSAVE_LIMIT,
  );
}

export async function appendAutosave(snapshot: CmsOverrides, label = "Automatisch gespeichert", force = false) {
  const items = await readAutosaves();
  const savedAt = snapshot.updatedAt || new Date().toISOString();
  const latest = items[0];
  if (!force && latest?.savedAt) {
    const gap = Date.parse(savedAt) - Date.parse(latest.savedAt);
    if (Number.isFinite(gap) && gap < AUTOSAVE_CHECKPOINT_MS) return latest;
  }
  const next: CmsAutosave = {
    id: newAutosaveId(),
    savedAt,
    label,
    summary: summarizeOverrides(snapshot),
    snapshot: sanitizeOverrides(snapshot),
  };
  await writeCmsJson("autosaves.json", { items: keepRetained([next, ...items], ADMIN_AUTOSAVE_LIMIT) });
  return next;
}

export async function autosaveById(id: string) {
  const items = await readAutosaves();
  return items.find((item) => item.id === id) ?? null;
}
