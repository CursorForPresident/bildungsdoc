import { editorialPages } from "@/lib/editorial-pages";
import { programs } from "@/lib/site-content";
import type { SitePage } from "@/lib/cms/site-pages";

const STATIC_PATHS = [
  "/",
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
  "/podcast",
];

export function knownInternalPaths(sitePages: SitePage[] = []) {
  const paths = new Set(STATIC_PATHS);
  for (const program of programs) paths.add(`/programme/${program.slug}`);
  for (const page of editorialPages) paths.add(page.href);
  for (const page of sitePages) paths.add(`/${page.slug}`);
  return paths;
}

export function checkInternalHref(href: string, sitePages: SitePage[] = []) {
  const value = href.trim();
  if (!value) return { ok: false, reason: "Linkziel fehlt." };
  if (value.startsWith("https://")) return { ok: true, reason: "Externer Link." };
  if (!value.startsWith("/") || value.startsWith("//")) return { ok: false, reason: "Nur interne Pfade oder https-Links." };
  const path = value.split("?")[0]?.split("#")[0] || "/";
  if (knownInternalPaths(sitePages).has(path) || path.startsWith("/blog/") || path.startsWith("/katalog/")) {
    return { ok: true, reason: "Ziel gefunden." };
  }
  return { ok: false, reason: "Dieses Ziel ist auf der Website nicht bekannt." };
}
