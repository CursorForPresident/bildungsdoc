import { EDITABLE_PAGES } from "@/lib/cms/editable-pages";

export const LAST_EDIT_PATH = "bd_cms_last_path";

const GROUP_HREF: Record<string, string> = {
  Marke: "/",
  Startseite: "/",
  FAQ: "/faq",
  "FAQ Kurz": "/faq",
  Ablauf: "/ablauf",
  Fakten: "/",
  Garantien: "/",
  "USA Classic": "/programme/usa-classic",
  Kontakt: "/kontakt",
  Suche: "/suche",
  Navigation: "/",
  Fußzeile: "/",
  Programme: "/programme",
  "Programm-Details": "/programme",
  Bilder: "/",
};

export function safeInternalPath(href: string | null | undefined) {
  const raw = (href ?? "").trim();
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\") || raw.includes("://")) return "/";
  try {
    const url = new URL(raw, "https://bildungsdoc.local");
    if (url.origin !== "https://bildungsdoc.local") return "/";
    const path = `${url.pathname}${url.search}${url.hash}`;
    return path || "/";
  } catch {
    return "/";
  }
}

export function hrefFromPageId(id: string) {
  if (!id || id === "home") return "/";
  return safeInternalPath(`/${id.replace(/\./g, "/")}`);
}

export function hrefForAdminGroup(group: string) {
  return GROUP_HREF[group] ?? "/";
}

export function readLastEditPath() {
  try {
    return safeInternalPath(sessionStorage.getItem(LAST_EDIT_PATH) || "/");
  } catch {
    return "/";
  }
}

export function writeLastEditPath(pathname: string) {
  const path = safeInternalPath(pathname.split("?")[0] || "/");
  if (path.startsWith("/admin")) return;
  try {
    sessionStorage.setItem(LAST_EDIT_PATH, path);
  } catch {
    // ignore
  }
}

export function editPageChoices(custom: Array<{ slug: string; title: string }> = []) {
  const known = EDITABLE_PAGES.map(([id, label]) => ({ href: hrefFromPageId(id), label }));
  const extra = custom
    .filter((page) => page.slug)
    .map((page) => ({ href: safeInternalPath(`/${page.slug}`), label: page.title || page.slug }));
  const seen = new Set<string>();
  return [...known, ...extra].filter((item) => {
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });
}
