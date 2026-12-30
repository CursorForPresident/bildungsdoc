import { isAllowedStoredImage } from "@/lib/cms/public-safe";
import { PAGE_STATUSES, type PageStatus } from "@/lib/cms/studio";

export type SitePage = {
  slug: string;
  title: string;
  lead: string;
  image: string;
  imageAlt: string;
  published: boolean;
  inNav: boolean;
  seoTitle: string;
  seoDescription: string;
  status: PageStatus;
  scheduledAt: string;
  noindex: boolean;
  template: string;
  navParent: string;
  navOrder: number;
};

const MAX_PAGES = 40;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const TEMPLATES = new Set(["blank", "article", "landing", "faq"]);

const RESERVED = new Set([
  "admin",
  "api",
  "blog",
  "faq",
  "kontakt",
  "suche",
  "katalog",
  "programme",
  "podcast",
  "videos",
  "beratung",
  "ablauf",
  "ueber-uns",
  "impressum",
  "datenschutz",
  "uploads",
  "au-pair",
  "abenteuerreisen",
  "wwoofing",
  "kurzprogramme-im-ausland",
  "arbeitswelt-von-morgen",
  "nach-dem-abi",
  "auslandsversicherungen",
  "beratung-abbruch-schule-ausbildung-studium",
  "auslandsberatung",
  "beratung-auslandsjahr",
  "beratung-kurzprogramme-ausland",
  "beratung-schueleraustausch",
  "beratung-sprachreisen",
  "beratung-berufsorientierung",
  "podcast-auslandsjahr-nach-der-schule",
  "podcast-lebenswege-mit-auslandsjahren",
  "podcast-high-school-year",
  "podcast-sprachreisen",
  "veranstaltungen",
  "goodbye-and-go",
  "infoveranstaltung-schuelersprachreise-schueleraustausch",
  "infoveranstaltung-auslandsjahr",
  "finde-deinen-weg",
  "arbeitsmarkt-der-zukunft",
]);

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").trim().slice(0, max);
}

export function slugifyPageTitle(title: string) {
  return title
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function isReservedSlug(slug: string) {
  return RESERVED.has(slug);
}

export function isValidPageSlug(slug: string) {
  return SLUG.test(slug) && slug.length >= 2 && slug.length <= 60 && !isReservedSlug(slug);
}

export function emptySitePage(slug: string, title: string, template = "article"): SitePage {
  return {
    slug,
    title: title.trim() || "Neue Seite",
    lead: "Neuer Text.",
    image: "",
    imageAlt: "",
    published: false,
    inNav: false,
    seoTitle: "",
    seoDescription: "",
    status: "draft",
    scheduledAt: "",
    noindex: false,
    template: TEMPLATES.has(template) ? template : "article",
    navParent: "",
    navOrder: 100,
  };
}

function sanitizePage(input: unknown): SitePage | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const slug = cleanText(raw.slug, 60).toLowerCase();
  if (!isValidPageSlug(slug)) return null;
  const image = cleanText(raw.image, 500);
  const status = PAGE_STATUSES.includes(raw.status as PageStatus)
    ? (raw.status as PageStatus)
    : raw.published === false
      ? "draft"
      : "published";
  const scheduledAt = typeof raw.scheduledAt === "string" ? raw.scheduledAt.slice(0, 40) : "";
  const page: SitePage = {
    slug,
    title: cleanText(raw.title, 160) || "Neue Seite",
    lead: cleanText(raw.lead, 2000),
    image: image && isAllowedStoredImage(image) ? image : "",
    imageAlt: cleanText(raw.imageAlt, 180),
    published: false,
    inNav: raw.inNav === true,
    seoTitle: cleanText(raw.seoTitle, 70),
    seoDescription: cleanText(raw.seoDescription, 180),
    status,
    scheduledAt,
    noindex: raw.noindex === true,
    template: typeof raw.template === "string" && TEMPLATES.has(raw.template) ? raw.template : "article",
    navParent: typeof raw.navParent === "string" && raw.navParent.startsWith("/") && !raw.navParent.startsWith("//") ? raw.navParent.slice(0, 120) : "",
    navOrder: Number.isFinite(Number(raw.navOrder)) ? Math.min(999, Math.max(0, Math.round(Number(raw.navOrder)))) : 100,
  };
  page.published = page.status === "published" || (page.status === "scheduled" && Boolean(page.scheduledAt) && Date.parse(page.scheduledAt) <= Date.now());
  return page;
}

export function sanitizeSitePages(input: unknown): SitePage[] {
  if (!Array.isArray(input)) return [];
  const out: SitePage[] = [];
  const seen = new Set<string>();
  for (const item of input) {
    if (out.length >= MAX_PAGES) break;
    const page = sanitizePage(item);
    if (!page || seen.has(page.slug)) continue;
    seen.add(page.slug);
    out.push(page);
  }
  return out;
}

export function sitePageBySlug(pages: SitePage[] | undefined, slug: string) {
  return (pages ?? []).find((page) => page.slug === slug) ?? null;
}

export function uniquePageSlug(base: string, taken: string[]) {
  const root = (base || "seite").slice(0, 50);
  if (isValidPageSlug(root) && !taken.includes(root)) return root;
  for (let index = 2; index < 50; index += 1) {
    const next = `${root.slice(0, 56)}-${index}`;
    if (isValidPageSlug(next) && !taken.includes(next)) return next;
  }
  return "";
}

export function withPageStatus(page: SitePage, status: PageStatus, scheduledAt = page.scheduledAt): SitePage {
  const next = { ...page, status, scheduledAt: status === "scheduled" ? scheduledAt : page.scheduledAt };
  next.published =
    next.status === "published" || (next.status === "scheduled" && Boolean(next.scheduledAt) && Date.parse(next.scheduledAt) <= Date.now());
  return next;
}
