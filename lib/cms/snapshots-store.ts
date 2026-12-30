import { ADMIN_SNAPSHOT_LIMIT } from "@/lib/cms/constants";
import { keepRetained } from "@/lib/cms/retention";
import { sanitizeOverrides, type CmsOverrides } from "@/lib/cms/store";
import { summarizeOverrides } from "@/lib/cms/diff";
import { readCmsJson, writeCmsJson } from "@/lib/durable-json";

export type CmsSnapshot = {
  id: string;
  savedAt: string;
  label: string;
  summary: { texts: number; pages: number; sitePages: number };
  snapshot: CmsOverrides;
};

type SnapshotFile = { items: CmsSnapshot[] };

function newSnapshotId() {
  return `k${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 40);
}

export async function readSnapshots(): Promise<CmsSnapshot[]> {
  const parsed = await readCmsJson<SnapshotFile>("snapshots.json");
  if (!parsed || !Array.isArray(parsed.items)) return [];
  return keepRetained(
    parsed.items.filter((item) => item && typeof item.id === "string" && item.snapshot),
    ADMIN_SNAPSHOT_LIMIT,
  ).map((item) => ({
      id: item.id.slice(0, 40),
      savedAt: typeof item.savedAt === "string" ? item.savedAt : "",
      label: typeof item.label === "string" ? item.label.slice(0, 80) : "Snapshot",
      summary: item.summary ?? summarizeOverrides(item.snapshot),
      snapshot: sanitizeOverrides(item.snapshot),
    }));
}

export async function appendSnapshot(snapshot: CmsOverrides, label = "Vor Speicherung") {
  if (!snapshot.updatedAt && Object.keys(snapshot.texts).length === 0 && Object.keys(snapshot.images).length === 0) {
    return null;
  }
  const items = await readSnapshots();
  const next: CmsSnapshot = {
    id: newSnapshotId(),
    savedAt: new Date().toISOString(),
    label,
    summary: summarizeOverrides(snapshot),
    snapshot: sanitizeOverrides(snapshot),
  };
  await writeCmsJson("snapshots.json", { items: keepRetained([next, ...items], ADMIN_SNAPSHOT_LIMIT) });
  return next;
}
