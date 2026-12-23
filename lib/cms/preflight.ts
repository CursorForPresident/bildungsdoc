import type { CmsOverrides } from "@/lib/cms/overrides";
import { collectUnapprovedEmbeds } from "@/lib/cms/gdpr";
import { containsEuroAmount } from "@/lib/cms/public-safe";

export type PreflightIssue = {
  level: "error" | "warn";
  text: string;
};

export function runPreflight(overrides: CmsOverrides, live?: { h1Count?: number; overflow?: boolean; missingPrivacy?: boolean }) {
  const issues: PreflightIssue[] = [];
  if (typeof live?.h1Count === "number" && live.h1Count !== 1) {
    issues.push({ level: "error", text: `Die Seite hat ${live.h1Count} H1-Überschriften, erwartet ist genau eine.` });
  }
  if (live?.overflow) {
    issues.push({ level: "error", text: "Im aktuellen Viewport gibt es horizontalen Überlauf." });
  }
  if (live?.missingPrivacy) {
    issues.push({ level: "error", text: "Eine Pflicht-Checkbox zum Datenschutz fehlt oder ist nicht gesetzt." });
  }

  for (const [key, value] of Object.entries(overrides.texts)) {
    if (!value.trim()) issues.push({ level: "warn", text: `Leeres Textfeld: ${key}` });
    if (containsEuroAmount(value)) issues.push({ level: "error", text: `Euro-Betrag in ${key} ist nicht erlaubt.` });
    if (issues.length > 24) break;
  }

  const embeds = collectUnapprovedEmbeds(
    [
      ...Object.values(overrides.texts),
      ...overrides.sitePages.flatMap((page) => [page.lead, page.title]),
      ...Object.values(overrides.pages).flatMap((blocks) => blocks.flatMap((block) => [block.text, block.href, block.answer])),
    ],
    overrides.studio.approvedEmbeds,
  );
  if (embeds.length > 0) {
    issues.push({ level: "warn", text: `Nicht freigegebene Einbettung: ${embeds.join(", ")}` });
  }

  for (const page of overrides.sitePages) {
    if (page.image && !page.imageAlt.trim()) {
      issues.push({ level: "warn", text: `Alt-Text fehlt bei /${page.slug}.` });
    }
    if (/https?:\/\//i.test(page.seoTitle) || /https?:\/\//i.test(page.seoDescription)) {
      issues.push({ level: "error", text: `SEO-Felder von /${page.slug} dürfen keine fremde Domain enthalten.` });
    }
  }

  return issues;
}

export function livePreflightFromDocument() {
  if (typeof document === "undefined") return { h1Count: 1, overflow: false, missingPrivacy: false };
  const h1Count = document.querySelectorAll("h1").length;
  const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;
  const forms = [...document.querySelectorAll("form")];
  const missingPrivacy = forms.some((form) => {
    const box = form.querySelector<HTMLInputElement>('input[name="privacy"]');
    return Boolean(box) && box?.required !== true;
  });
  return { h1Count, overflow, missingPrivacy };
}
