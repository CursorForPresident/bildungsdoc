import {
  newCommentId,
  pickCommentsFile,
  sanitizeComment,
  sanitizeCommentsFile,
  type CommentsFile,
  type VisualComment,
} from "@/lib/cms/comments";
import { deletePublicJson, readCmsJson, writeCmsJson, writeSealedJson } from "@/lib/durable-json";

const FILE = "comments.json";

async function readCommentsFile(): Promise<CommentsFile> {
  const current = await readCmsJson<unknown>(FILE);
  return pickCommentsFile(current ? [current] : []);
}

export async function readComments(): Promise<VisualComment[]> {
  return (await readCommentsFile()).items;
}

function mergeCommentItems(base: VisualComment[], incoming: VisualComment[], removedIds: string[]) {
  const removed = new Set(removedIds);
  const byId = new Map<string, VisualComment>();
  for (const item of base) {
    if (!removed.has(item.id)) byId.set(item.id, item);
  }
  for (const item of incoming) {
    if (removed.has(item.id)) byId.delete(item.id);
    else byId.set(item.id, item);
  }
  return [...byId.values()];
}

async function writeCommentsFile(items: VisualComment[], previousRevision: number) {
  const clean = sanitizeCommentsFile({
    items,
    revision: previousRevision + 1,
    updatedAt: new Date().toISOString(),
  });
  await writeCmsJson(FILE, clean);
  return clean;
}

export async function replicateCommentsBackup() {
  const current = await readCmsJson<unknown>(FILE);
  if (!current) return;
  try {
    await writeSealedJson(FILE, current);
  } catch {
    // Private Blob bleibt die Hauptablage.
  }
  await deletePublicJson(FILE);
}

async function persistMutation(
  mutate: (current: CommentsFile) => { items: VisualComment[]; removedIds?: string[] } | null,
) {
  const current = await readCommentsFile();
  const plan = mutate(current);
  if (!plan) return null;
  const removedIds = plan.removedIds ?? [];
  const merged = mergeCommentItems(current.items, plan.items, removedIds);
  const written = await writeCommentsFile(merged, current.revision);
  return written.items;
}

export async function createComment(input: unknown) {
  const draft = sanitizeComment(
    {
      ...(input && typeof input === "object" ? (input as Record<string, unknown>) : {}),
      id: newCommentId(),
      resolved: false,
      createdAt: new Date().toISOString(),
    },
    newCommentId(),
  );
  if (!draft) return null;
  return persistMutation((current) => ({
    items: [draft, ...current.items.filter((item) => item.id !== draft.id)],
  }));
}

export async function patchComment(id: string, patch: { resolved?: unknown; text?: unknown }) {
  return persistMutation((current) => {
    const index = current.items.findIndex((item) => item.id === id);
    if (index < 0) return null;
    const item = current.items[index];
    const next = sanitizeComment({
      ...item,
      resolved: typeof patch.resolved === "boolean" ? patch.resolved : item.resolved,
      text: typeof patch.text === "string" ? patch.text : item.text,
    });
    if (!next) return null;
    const copy = [...current.items];
    copy[index] = next;
    return { items: copy };
  });
}

export async function deleteComment(id: string) {
  return persistMutation((current) => {
    if (!current.items.some((item) => item.id === id)) return null;
    return {
      items: current.items.filter((item) => item.id !== id),
      removedIds: [id],
    };
  });
}

export async function clearComments() {
  return persistMutation((current) => ({
    items: [],
    removedIds: current.items.map((item) => item.id),
  }));
}
