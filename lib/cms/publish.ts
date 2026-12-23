import type { SitePage } from "@/lib/cms/site-pages";
import { sitePageBySlug } from "@/lib/cms/site-pages";
import type { PageMeta, PageStatus } from "@/lib/cms/studio";

export { sitePageBySlug };

export function pageStatusOf(page: Pick<SitePage, "published" | "status">): PageStatus {
  if (page.status === "draft" || page.status === "scheduled" || page.status === "published") return page.status;
  return page.published ? "published" : "draft";
}

export function isScheduleDue(scheduledAt: string | undefined, now = Date.now()) {
  if (!scheduledAt) return false;
  const time = Date.parse(scheduledAt);
  return Number.isFinite(time) && time <= now;
}

export function sitePageIsLive(page: SitePage, now = Date.now()) {
  const status = pageStatusOf(page);
  if (status === "published") return true;
  if (status === "scheduled") return isScheduleDue(page.scheduledAt, now);
  return false;
}

export function metaIsLive(meta: PageMeta | undefined, fallbackPublished = true, now = Date.now()) {
  if (!meta) return fallbackPublished;
  if (meta.status === "published") return true;
  if (meta.status === "scheduled") return isScheduleDue(meta.scheduledAt, now);
  return false;
}

export function metaNoindex(meta: PageMeta | undefined) {
  return Boolean(meta?.noindex);
}
