import type { BlogBlock, BlogPost } from "@/lib/blog";

function same(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function pick3<T>(base: T, local: T, remote: T): T {
  if (same(local, remote)) return local;
  if (same(local, base)) return remote;
  if (same(remote, base)) return local;
  return local;
}

function mergeBlocks(base: BlogBlock[], local: BlogBlock[], remote: BlogBlock[]): BlogBlock[] {
  if (same(local, base)) return remote;
  if (same(remote, base)) return local;
  if (same(local, remote)) return local;
  const max = Math.max(local.length, remote.length);
  const out: BlogBlock[] = [];
  for (let index = 0; index < max; index += 1) {
    const b = base[index];
    const l = local[index];
    const r = remote[index];
    if (!l && r) {
      out.push(r);
      continue;
    }
    if (l && !r) {
      if (b && same(l, b)) continue;
      out.push(l);
      continue;
    }
    if (l && r) out.push(pick3(b ?? l, l, r));
  }
  return out;
}

export function mergeBlogPost(base: BlogPost, local: BlogPost, remote: BlogPost): BlogPost {
  return {
    slug: pick3(base.slug, local.slug, remote.slug),
    title: pick3(base.title, local.title, remote.title),
    summary: pick3(base.summary, local.summary, remote.summary),
    category: pick3(base.category, local.category, remote.category),
    date: pick3(base.date, local.date, remote.date),
    image: pick3(base.image, local.image, remote.image),
    paragraphs: pick3(base.paragraphs, local.paragraphs, remote.paragraphs),
    blocks: mergeBlocks(base.blocks ?? [], local.blocks ?? [], remote.blocks ?? []),
    published: pick3(base.published, local.published, remote.published),
    noindex: pick3(base.noindex, local.noindex, remote.noindex),
  };
}
