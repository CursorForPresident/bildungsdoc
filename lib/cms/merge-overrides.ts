import type { CmsStyle } from "@/lib/cms/styles";
import type { PageBlock, PageBlocksMap } from "@/lib/cms/page-blocks";
import type { SitePage } from "@/lib/cms/site-pages";
import type { CmsStudio, CommentPin, CmsRedirect, CmsVariable, SyncedPattern, TrashItem } from "@/lib/cms/studio";
import { emptyOverrides, normalizeOverrides, type CmsOverrides } from "@/lib/cms/overrides";

function same(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function pick3<T>(base: T, local: T, remote: T): T {
  if (same(local, remote)) return local;
  if (same(local, base)) return remote;
  if (same(remote, base)) return local;
  return local;
}

function isSafeMergeKey(key: string) {
  return Boolean(key) && key !== "__proto__" && key !== "prototype" && key !== "constructor";
}

function mergeStringMap(
  base: Record<string, string>,
  local: Record<string, string>,
  remote: Record<string, string>,
) {
  const keys = new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(remote)]);
  const out: Record<string, string> = {};
  for (const key of keys) {
    if (!isSafeMergeKey(key)) continue;
    const b = base[key];
    const l = local[key];
    const r = remote[key];
    if (l === undefined && r === undefined) continue;
    if (l === undefined) {
      if (r !== undefined) out[key] = r;
      continue;
    }
    if (r === undefined) {
      if (b !== undefined && same(l, b)) continue;
      out[key] = l;
      continue;
    }
    out[key] = pick3(b ?? "", l, r);
  }
  return out;
}

function mergeStyleMap(
  base: Record<string, CmsStyle>,
  local: Record<string, CmsStyle>,
  remote: Record<string, CmsStyle>,
) {
  const keys = new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(remote)]);
  const out: Record<string, CmsStyle> = {};
  for (const key of keys) {
    if (!isSafeMergeKey(key)) continue;
    const b = base[key];
    const l = local[key];
    const r = remote[key];
    if (l === undefined && r === undefined) continue;
    if (l === undefined) {
      continue;
    }
    if (r === undefined) {
      if (b !== undefined && same(l, b)) continue;
      out[key] = l;
      continue;
    }
    out[key] = pick3(b ?? {}, l, r);
  }
  return out;
}

function mergeById<T extends { id: string }>(base: T[], local: T[], remote: T[]): T[] {
  const baseMap = new Map(base.map((item) => [item.id, item]));
  const localMap = new Map(local.map((item) => [item.id, item]));
  const remoteMap = new Map(remote.map((item) => [item.id, item]));
  const ids = new Set([...local.map((item) => item.id), ...remote.map((item) => item.id), ...base.map((item) => item.id)]);
  const merged = new Map<string, T>();
  for (const id of ids) {
    const b = baseMap.get(id);
    const l = localMap.get(id);
    const r = remoteMap.get(id);
    if (!l && !r) continue;
    if (!l) {
      if (b && same(r, b)) continue;
      if (r) merged.set(id, r);
      continue;
    }
    if (!r) {
      if (b && same(l, b)) continue;
      merged.set(id, l);
      continue;
    }
    merged.set(id, pick3(b ?? l, l, r));
  }
  const localOrder = local.map((item) => item.id).filter((id) => merged.has(id));
  const remoteOnly = remote.map((item) => item.id).filter((id) => merged.has(id) && !localMap.has(id));
  const order = [...localOrder];
  for (const id of remoteOnly) {
    if (!order.includes(id)) order.push(id);
  }
  return order.map((id) => merged.get(id)).filter((item): item is T => Boolean(item));
}

function mergeBlockTree(base: PageBlock[], local: PageBlock[], remote: PageBlock[]): PageBlock[] {
  const merged = mergeById(base, local, remote);
  const baseMap = new Map(base.map((item) => [item.id, item]));
  const localMap = new Map(local.map((item) => [item.id, item]));
  const remoteMap = new Map(remote.map((item) => [item.id, item]));
  return merged.map((block) => {
    const inner = mergeBlockTree(baseMap.get(block.id)?.innerBlocks ?? [], localMap.get(block.id)?.innerBlocks ?? [], remoteMap.get(block.id)?.innerBlocks ?? []);
    return { ...block, innerBlocks: inner };
  });
}

function mergePages(base: PageBlocksMap, local: PageBlocksMap, remote: PageBlocksMap): PageBlocksMap {
  const keys = new Set([...Object.keys(base), ...Object.keys(local), ...Object.keys(remote)]);
  const out: PageBlocksMap = {};
  for (const key of keys) {
    if (!isSafeMergeKey(key)) continue;
    const b = base[key] ?? [];
    const l = local[key];
    const r = remote[key];
    if (!l && !r) continue;
    if (!l) {
      if (same(r, b) && key in base) continue;
      if (r && r.length > 0) out[key] = r;
      continue;
    }
    if (!r) {
      if (same(l, b) && key in base) continue;
      if (l.length > 0) out[key] = l;
      continue;
    }
    const blocks = mergeBlockTree(b, l, r);
    if (blocks.length > 0) out[key] = blocks;
  }
  return out;
}

function mergeSitePages(base: SitePage[], local: SitePage[], remote: SitePage[]): SitePage[] {
  const withId = (pages: SitePage[]) => pages.map((page) => ({ ...page, id: page.slug }));
  return mergeById(withId(base), withId(local), withId(remote)).map(({ id: _id, ...page }) => page);
}

function mergeHiddenFields(base: string[], local: string[], remote: string[]) {
  const keys = new Set([...base, ...local, ...remote]);
  const out: string[] = [];
  for (const key of keys) {
    const inBase = base.includes(key);
    const inLocal = local.includes(key);
    const inRemote = remote.includes(key);
    if (inLocal === inRemote) {
      if (inLocal) out.push(key);
      continue;
    }
    if (inLocal === inBase) {
      if (inRemote) out.push(key);
      continue;
    }
    if (inRemote === inBase) {
      if (inLocal) out.push(key);
      continue;
    }
    out.push(key);
  }
  return out;
}

function mergeStudio(base: CmsStudio, local: CmsStudio, remote: CmsStudio) {
  return {
    trash: mergeById(base.trash, local.trash, remote.trash) as TrashItem[],
    redirects: mergeRedirects(base.redirects, local.redirects, remote.redirects),
    patterns: mergeById(base.patterns, local.patterns, remote.patterns) as SyncedPattern[],
    variables: mergeVariables(base.variables, local.variables, remote.variables),
    comments: mergeById(base.comments, local.comments, remote.comments) as CommentPin[],
    pageMeta: pick3(base.pageMeta, local.pageMeta, remote.pageMeta),
    pageSeo: pick3(base.pageSeo ?? {}, local.pageSeo ?? {}, remote.pageSeo ?? {}),
    mediaAlts: mergeStringMap(base.mediaAlts, local.mediaAlts, remote.mediaAlts),
    mediaMap: mergeStringMap(base.mediaMap, local.mediaMap, remote.mediaMap),
    tokens: pick3(base.tokens, local.tokens, remote.tokens),
    lock: remote.lock ?? local.lock,
    approvedEmbeds: pick3(base.approvedEmbeds, local.approvedEmbeds, remote.approvedEmbeds),
    events: pick3(base.events ?? [], local.events ?? [], remote.events ?? []),
    hiddenFields: mergeHiddenFields(base.hiddenFields ?? [], local.hiddenFields ?? [], remote.hiddenFields ?? []),
  };
}

function mergeRedirects(base: CmsRedirect[], local: CmsRedirect[], remote: CmsRedirect[]) {
  const key = (rule: CmsRedirect) => rule.from;
  const baseMap = new Map(base.map((item) => [key(item), item]));
  const localMap = new Map(local.map((item) => [key(item), item]));
  const remoteMap = new Map(remote.map((item) => [key(item), item]));
  const keys = new Set([...localMap.keys(), ...remoteMap.keys(), ...baseMap.keys()]);
  const out: CmsRedirect[] = [];
  for (const from of keys) {
    const b = baseMap.get(from);
    const l = localMap.get(from);
    const r = remoteMap.get(from);
    if (!l && !r) continue;
    if (!l) {
      if (b && same(r, b)) continue;
      if (r) out.push(r);
      continue;
    }
    if (!r) {
      if (b && same(l, b)) continue;
      out.push(l);
      continue;
    }
    out.push(pick3(b ?? l, l, r));
  }
  return out;
}

function mergeVariables(base: CmsVariable[], local: CmsVariable[], remote: CmsVariable[]) {
  const baseMap = new Map(base.map((item) => [item.key, item]));
  const localMap = new Map(local.map((item) => [item.key, item]));
  const remoteMap = new Map(remote.map((item) => [item.key, item]));
  const keys = new Set([...localMap.keys(), ...remoteMap.keys(), ...baseMap.keys()]);
  const out: CmsVariable[] = [];
  for (const key of keys) {
    const b = baseMap.get(key);
    const l = localMap.get(key);
    const r = remoteMap.get(key);
    if (!l && !r) continue;
    if (!l) {
      if (b && same(r, b)) continue;
      if (r) out.push(r);
      continue;
    }
    if (!r) {
      if (b && same(l, b)) continue;
      out.push(l);
      continue;
    }
    out.push(pick3(b ?? l, l, r));
  }
  return out;
}

export function mergeOverrides(baseInput: CmsOverrides, localInput: CmsOverrides, remoteInput: CmsOverrides): CmsOverrides {
  const base = normalizeOverrides(baseInput ?? emptyOverrides());
  const local = normalizeOverrides(localInput ?? emptyOverrides());
  const remote = normalizeOverrides(remoteInput ?? emptyOverrides());
  return normalizeOverrides({
    updatedAt: remote.updatedAt || local.updatedAt,
    texts: mergeStringMap(base.texts, local.texts, remote.texts),
    images: mergeStringMap(base.images, local.images, remote.images),
    styles: mergeStyleMap(base.styles, local.styles, remote.styles),
    pages: mergePages(base.pages, local.pages, remote.pages),
    sitePages: mergeSitePages(base.sitePages, local.sitePages, remote.sitePages),
    studio: mergeStudio(base.studio, local.studio, remote.studio),
  });
}

export function mergePageBlocks(base: PageBlock[], local: PageBlock[], remote: PageBlock[]) {
  return mergeBlockTree(base, local, remote);
}
