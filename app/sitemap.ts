import type { MetadataRoute } from "next";
import { readOverrides } from "@/lib/cms/store";
import { editorialPages } from "@/lib/editorial-pages";
import { readPostList } from "@/lib/blog";
import { programs } from "@/lib/site-content";

const base = "https://www.bildungsdoc.de";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
    "/suche",
    "/impressum",
    "/datenschutz",
  ];
  const programPaths = programs.map((program) => `/programme/${program.slug}`);
  const editorialPaths = editorialPages.map((page) => page.href);
  const posts = await readPostList();
  const blogPaths = posts.filter((post) => post.published && post.slug).map((post) => `/blog/${post.slug}`);
  const customPaths = (await readOverrides()).sitePages.filter((page) => page.published).map((page) => `/${page.slug}`);
  return [...staticPaths, ...programPaths, ...editorialPaths, ...blogPaths, ...customPaths].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date("2026-12-09"),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/programme/") ? 0.8 : 0.5,
  }));
}
