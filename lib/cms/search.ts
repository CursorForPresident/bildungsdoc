import { buildTextCatalog, defaultTextValue } from "@/lib/cms/catalog";
import type { CmsOverrides } from "@/lib/cms/overrides";
import { readPostList } from "@/lib/blog";
import { readAdminFaqs } from "@/lib/faq-store";

export type AdminSearchHit = {
  kind: "page" | "text" | "block" | "blog" | "faq" | "event" | "trash" | "redirect";
  label: string;
  href: string;
  detail: string;
};

export async function searchAdmin(overrides: CmsOverrides, query: string): Promise<AdminSearchHit[]> {
  const needle = query.trim().toLowerCase();
  if (needle.length < 2) return [];
  const hits: AdminSearchHit[] = [];

  for (const page of overrides.sitePages) {
    if (`${page.title} ${page.slug} ${page.lead}`.toLowerCase().includes(needle)) {
      hits.push({ kind: "page", label: page.title, href: `/${page.slug}`, detail: `/${page.slug} · ${page.status}` });
    }
  }

  for (const item of buildTextCatalog()) {
    const value = overrides.texts[item.key] ?? defaultTextValue(item.key);
    if (`${item.label} ${item.key} ${value}`.toLowerCase().includes(needle)) {
      hits.push({ kind: "text", label: item.label, href: "/admin", detail: item.group });
    }
    if (hits.length >= 40) return hits;
  }

  for (const [pageId, blocks] of Object.entries(overrides.pages)) {
    for (const block of blocks) {
      const hay = `${block.heading} ${block.text} ${block.question} ${block.answer}`.toLowerCase();
      if (hay.includes(needle)) {
        hits.push({
          kind: "block",
          label: block.heading || block.question || block.text.slice(0, 48) || block.type,
          href: pageId === "home" ? "/" : `/${pageId.replace(/\./g, "/")}`,
          detail: pageId,
        });
      }
    }
  }

  const faqs = await readAdminFaqs();
  for (const faq of faqs) {
    if (`${faq.question} ${faq.answer} ${faq.category}`.toLowerCase().includes(needle)) {
      hits.push({ kind: "faq", label: faq.question, href: "/faq", detail: faq.category });
    }
    if (hits.length >= 40) return hits;
  }

  for (const event of overrides.studio.events) {
    if (`${event.title} ${event.place} ${event.date}`.toLowerCase().includes(needle)) {
      hits.push({ kind: "event", label: event.title, href: "/admin", detail: `${event.date} · ${event.status}` });
    }
  }

  const posts = await readPostList();
  for (const post of posts) {
    if (`${post.title} ${post.slug} ${post.summary}`.toLowerCase().includes(needle)) {
      hits.push({ kind: "blog", label: post.title, href: `/blog/${post.slug}`, detail: post.published ? "Blog" : "Blog-Entwurf" });
    }
  }

  for (const item of overrides.studio.trash) {
    if (`${item.title} ${item.pageId}`.toLowerCase().includes(needle)) {
      hits.push({ kind: "trash", label: item.title, href: "/admin", detail: "Papierkorb" });
    }
  }

  for (const rule of overrides.studio.redirects) {
    if (`${rule.from} ${rule.to}`.toLowerCase().includes(needle)) {
      hits.push({ kind: "redirect", label: `${rule.from} → ${rule.to}`, href: "/admin", detail: String(rule.code) });
    }
  }

  return hits.slice(0, 40);
}
