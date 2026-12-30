import type { MetadataRoute } from "next";
import { sitePageIsLive } from "@/lib/cms/publish";
import { readOverrides } from "@/lib/cms/store";
import { editorialPages } from "@/lib/editorial-pages";
import { readPublicPostList } from "@/lib/blog";
import { programs } from "@/lib/site-content";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

function asDate(value: string | undefined, fallback: Date) {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = await siteUrl();
  const staticPaths = [
    "",
    "/programme",
    "/ablauf",
    "/ueber-uns",
    "/faq",
    "/videos",
    "/beratung",
    "/kontakt",
    "/katalog",
    "/blog",
    "/impressum",
    "/datenschutz",
    "/podcast",
    "/veranstaltungen",
    "/arbeitswelt-von-morgen",
  ];
  const programPaths = programs.map((program) => `/programme/${program.slug}`);
  const editorialPaths = editorialPages.map((page) => page.href);
  const posts = await readPublicPostList();
  const overrides = await readOverrides();
  const fallback = asDate(overrides.updatedAt, new Date());
  const blogEntries = posts
    .filter((post) => post.slug)
    .map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: asDate(post.date, fallback),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }));
  const customPaths = overrides.sitePages.filter((page) => sitePageIsLive(page) && !page.noindex).map((page) => `/${page.slug}`);
  const pages = [...staticPaths, ...programPaths, ...editorialPaths, ...customPaths].map((path) => ({
    url: `${base}${path}`,
    lastModified: fallback,
    changeFrequency: (path === "" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: path === "" ? 1 : path.startsWith("/programme/") ? 0.8 : 0.5,
  }));
  return [...pages, ...blogEntries];
}
