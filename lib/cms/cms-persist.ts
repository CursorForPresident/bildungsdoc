export const BLOB_JSON_CACHE_SECONDS = 60;

export function blobJsonPutOptions(token: string) {
  return {
    addRandomSuffix: false as const,
    allowOverwrite: true as const,
    cacheControlMaxAge: BLOB_JSON_CACHE_SECONDS,
    contentType: "application/json",
    token,
  };
}

export function bustBlobUrl(url: string, now = Date.now()) {
  const next = new URL(url);
  next.searchParams.set("t", String(now));
  next.searchParams.set("cache", "0");
  return next.toString();
}

function stampOf(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const updatedAt = (value as { updatedAt?: unknown }).updatedAt;
  return typeof updatedAt === "string" ? updatedAt : "";
}

export function pickNewestCmsValue<T>(candidates: Array<T | null | undefined>): T | null {
  let best: T | null = null;
  let bestStamp = "";
  for (const candidate of candidates) {
    if (candidate == null) continue;
    const stamp = stampOf(candidate);
    if (!best) {
      best = candidate;
      bestStamp = stamp;
      continue;
    }
    if (stamp && (!bestStamp || stamp > bestStamp)) {
      best = candidate;
      bestStamp = stamp;
      continue;
    }
    if (!bestStamp && !stamp) {
      best = candidate;
    }
  }
  return best;
}

export function shouldAcceptIncomingSave(currentUpdatedAt?: string, baseUpdatedAt?: string) {
  if (!currentUpdatedAt || !baseUpdatedAt) return true;
  return baseUpdatedAt === currentUpdatedAt;
}

export function classicFitSectionHidden(hiddenFields: readonly string[] | undefined) {
  return Boolean(hiddenFields?.includes("classic.fit.title"));
}

export function isCmsFieldHidden(hiddenFields: readonly string[] | undefined, key: string) {
  return Boolean(hiddenFields?.includes(key));
}

export function stampCmsValue(value: unknown, now = new Date().toISOString()): unknown {
  if (Array.isArray(value)) return { updatedAt: now, items: value };
  if (value && typeof value === "object") {
    const record = value as { updatedAt?: unknown };
    if (typeof record.updatedAt === "string" && record.updatedAt) return value;
    return { ...(value as Record<string, unknown>), updatedAt: now };
  }
  return value;
}

export function unwrapCmsList(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object" && Array.isArray((value as { items?: unknown }).items)) {
    return (value as { items: unknown[] }).items;
  }
  return [];
}

export function saveBaseUpdatedAt(lastSavedAt: string | undefined, payloadUpdatedAt: string | undefined) {
  if (lastSavedAt && payloadUpdatedAt && payloadUpdatedAt < lastSavedAt) return lastSavedAt;
  return lastSavedAt || payloadUpdatedAt;
}
