import { mergeOverrides } from "@/lib/cms/merge-overrides";
import { emptyOverrides, type CmsOverrides } from "@/lib/cms/overrides";
import { readDraftOverrides, readOverrides, writeDraftOverrides } from "@/lib/cms/store";

export type CmsStoreSnapshot = {
  published: CmsOverrides;
  draft: CmsOverrides | null;
  previous: CmsOverrides | null;
  previousDraft: CmsOverrides | null;
};

export async function readCmsStores(): Promise<CmsStoreSnapshot> {
  const [published, draft] = await Promise.all([readOverrides(), readDraftOverrides()]);
  return { published, draft, previous: null, previousDraft: null };
}

export function latestCmsStore(published: CmsOverrides, draft: CmsOverrides | null): CmsOverrides {
  if (draft?.updatedAt && (!published.updatedAt || draft.updatedAt > published.updatedAt)) {
    return draft;
  }
  return published;
}

function stampOf(store: CmsOverrides | null | undefined) {
  return store?.updatedAt || "";
}

export function resolveMergeBase(
  baseUpdatedAt: string,
  stores: CmsStoreSnapshot,
): CmsOverrides {
  if (baseUpdatedAt) {
    if (stampOf(stores.draft) === baseUpdatedAt && stores.draft) return stores.draft;
    if (stampOf(stores.previousDraft) === baseUpdatedAt && stores.previousDraft) return stores.previousDraft;
    if (stampOf(stores.published) === baseUpdatedAt) return stores.published;
    if (stampOf(stores.previous) === baseUpdatedAt && stores.previous) return stores.previous;
  }
  return stores.published.updatedAt ? stores.published : emptyOverrides();
}

export function mergeIncomingWithLatest(
  incoming: CmsOverrides,
  baseUpdatedAt: string,
  stores: CmsStoreSnapshot,
): { body: CmsOverrides; merged: boolean; remote: CmsOverrides } {
  const remote = latestCmsStore(stores.published, stores.draft);
  const remoteStamp = stampOf(remote);
  if (!remoteStamp || remoteStamp === baseUpdatedAt) {
    return { body: incoming, merged: false, remote };
  }
  const base = resolveMergeBase(baseUpdatedAt, stores);
  return {
    body: mergeOverrides(base, incoming, remote),
    merged: true,
    remote,
  };
}

export async function writeMergedDraft(incoming: CmsOverrides, baseUpdatedAt: string) {
  let merged = false;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const stores = await readCmsStores();
    const next = mergeIncomingWithLatest(incoming, baseUpdatedAt, stores);
    merged = merged || next.merged;
    const draft = await writeDraftOverrides(next.body, stampOf(stores.draft));
    if (draft) return { draft, merged, stores };
  }

  throw new Error("DRAFT_WRITE");
}
