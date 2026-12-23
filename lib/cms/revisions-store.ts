import { ADMIN_REVISION_LIMIT } from "@/lib/cms/constants";
import { sanitizeOverrides, type CmsOverrides } from "@/lib/cms/store";
import { readCmsJson, writeCmsJson } from "@/lib/durable-json";
import { summarizeOverrides } from "@/lib/cms/diff";

export type CmsRevision = {
  id: string;
  savedAt: string;
  label: string;
  summary: { texts: number; pages: number; sitePages: number };
  snapshot: CmsOverrides;
};

type RevisionFile = { items: CmsRevision[] };

function newRevisionId() {
  return `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.slice(0, 40);
}

export async function readRevisions(): Promise<CmsRevision[]> {
  const parsed = await readCmsJson<RevisionFile>("revisions.json");
  if (!parsed || !Array.isArray(parsed.items)) return [];
  return parsed.items
    .filter((item) => item && typeof item.id === "string" && item.snapshot)
    .slice(0, ADMIN_REVISION_LIMIT)
    .map((item) => ({
      id: item.id.slice(0, 40),
      savedAt: typeof item.savedAt === "string" ? item.savedAt : "",
      label: typeof item.label === "string" ? item.label.slice(0, 80) : "Speicherung",
      summary: item.summary ?? summarizeOverrides(item.snapshot),
      snapshot: sanitizeOverrides(item.snapshot),
    }));
}

export async function appendRevision(snapshot: CmsOverrides, label = "Speicherung") {
  const items = await readRevisions();
  const next: CmsRevision = {
    id: newRevisionId(),
    savedAt: snapshot.updatedAt || new Date().toISOString(),
    label,
    summary: summarizeOverrides(snapshot),
    snapshot: sanitizeOverrides(snapshot),
  };
  await writeCmsJson("revisions.json", { items: [next, ...items].slice(0, ADMIN_REVISION_LIMIT) });
  return next;
}

export async function revisionById(id: string) {
  const items = await readRevisions();
  return items.find((item) => item.id === id) ?? null;
}
