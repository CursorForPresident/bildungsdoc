import { isAllowedStoredImage } from "@/lib/cms/public-safe";
import { editorialPages } from "@/lib/editorial-pages";
import { brand, programs } from "@/lib/site-content";

export type PageSeo = {
  focusKeyphrase: string;
  seoTitle: string;
  metaDescription: string;
  socialTitle: string;
  socialDescription: string;
  socialImage: string;
  geoPlace: string;
  geoRegion: string;
  geoArea: string;
  noindex: boolean;
};

export type SeoPageChoice = {
  path: string;
  label: string;
  title: string;
  description: string;
  keyphrase: string;
};

const PATH = /^\/[a-zA-Z0-9/_-]{0,120}$/;
const SEO_KEY = /^[a-zA-Z0-9._-]{1,80}$/;

export const DEFAULT_GEO = {
  geoPlace: "Dresden",
  geoRegion: "Sachsen",
  geoArea: "Dresden, Sachsen und Mitteldeutschland",
  latitude: "51.0532249",
  longitude: "13.7798566",
};

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/<[^>]*>/g, "").replace(/\u0000/g, "").trim().slice(0, max);
}

export function seoKeyFromPath(path: string) {
  const clean = (path.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (clean === "/") return "home";
  return clean.replace(/^\//, "").replace(/\//g, "__");
}

export function pathFromSeoKey(key: string) {
  if (key === "home") return "/";
  return `/${key.replace(/__/g, "/")}`;
}

export function emptyPageSeo(): PageSeo {
  return {
    focusKeyphrase: "",
    seoTitle: "",
    metaDescription: "",
    socialTitle: "",
    socialDescription: "",
    socialImage: "",
    geoPlace: DEFAULT_GEO.geoPlace,
    geoRegion: DEFAULT_GEO.geoRegion,
    geoArea: DEFAULT_GEO.geoArea,
    noindex: false,
  };
}

export function sanitizePageSeo(input: unknown): PageSeo | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const image = cleanText(raw.socialImage, 500);
  return {
    focusKeyphrase: cleanText(raw.focusKeyphrase, 80),
    seoTitle: cleanText(raw.seoTitle, 70),
    metaDescription: cleanText(raw.metaDescription, 180),
    socialTitle: cleanText(raw.socialTitle, 70),
    socialDescription: cleanText(raw.socialDescription, 180),
    socialImage: image && isAllowedStoredImage(image) ? image : "",
    geoPlace: cleanText(raw.geoPlace, 80) || DEFAULT_GEO.geoPlace,
    geoRegion: cleanText(raw.geoRegion, 80) || DEFAULT_GEO.geoRegion,
    geoArea: cleanText(raw.geoArea, 160) || DEFAULT_GEO.geoArea,
    noindex: raw.noindex === true,
  };
}

export function sanitizePageSeoMap(input: unknown): Record<string, PageSeo> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const out: Record<string, PageSeo> = {};
  for (const [rawKey, value] of Object.entries(input as Record<string, unknown>)) {
    if (Object.keys(out).length >= 120) break;
    const key = rawKey.trim();
    if (!SEO_KEY.test(key)) continue;
    const seo = sanitizePageSeo(value);
    if (seo) out[key] = seo;
  }
  return out;
}

function foldSeo(value: string) {
  return value
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

function clipSeo(value: string, max: number) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space >= 24 ? cut.slice(0, space) : cut).replace(/[.,;:]+$/, "").replace(/\s+(bei|oder|und|in|im|für|mit)$/i, "").trim();
}

function keyphraseFor(path: string, label: string) {
  if (path === "/") return "Auslandsberatung";
  if (label.trim()) return label.trim();
  const slug = path.replace(/^\//, "").split("/").pop() || "";
  return slug.replace(/-/g, " ") || label;
}

function localSeoPath(path: string) {
  return (
    path === "/" ||
    path === "/kontakt" ||
    path === "/beratung" ||
    path === "/ueber-uns" ||
    path === "/ablauf" ||
    path === "/veranstaltungen" ||
    path === "/auslandsberatung" ||
    path.startsWith("/beratung-")
  );
}

export function enrichSeoChoice(page: { path: string; label: string; title: string; description: string; keyphrase?: string }): SeoPageChoice {
  const keyphrase = (page.keyphrase || keyphraseFor(page.path, page.label)).trim();
  let title = page.title.replace(/\s+/g, " ").trim();
  if (title.length < 30 && localSeoPath(page.path) && !/dresden/i.test(title)) {
    title = `${title} in Dresden`.trim();
  }
  if (title.length < 30 && !/bildungsdoc/i.test(title)) {
    title = `${title} · bildungsdoc`.trim();
  }
  title = clipSeo(title, 60);
  let description = page.description.replace(/\s+/g, " ").trim();
  if (description.length < 110 && localSeoPath(page.path) && !/dresden/i.test(description)) {
    description = `${description} Beratung im Büro Dresden oder online.`.trim();
  }
  description = clipSeo(description, 156);
  return { path: page.path, label: page.label, title, description, keyphrase };
}

export function geoRegionCode(region: string) {
  const value = region.trim();
  if (/^DE-[A-Z]{2}$/i.test(value)) return value.toUpperCase();
  if (/sachsen/i.test(value)) return "DE-SN";
  return value || "DE-SN";
}

export function builtInSeoPages(): SeoPageChoice[] {
  const pages: Array<{ path: string; label: string; title: string; description: string }> = [
    { path: "/", label: "Home", title: brand.title, description: brand.description },
    { path: "/beratung", label: "Beratung", title: "Beratungstermin in Dresden oder online", description: "Kostenfreien Beratungstermin bei bildungsdoc im Büro Dresden oder online anfragen. Persönliche Auslandsberatung ohne Verkaufsdruck." },
    { path: "/programme", label: "Ausland", title: "Auslandsprogramme bei bildungsdoc", description: "Schüleraustausch, Sprachreisen, Auslandsjahr, Work & Travel, Freiwilligenarbeit und Förderung bei bildungsdoc in Dresden oder online." },
    { path: "/podcast", label: "Podcast", title: "Podcast zu Auslandsjahr und High School", description: "Folgen zu Auslandsjahr, High School, Sprachreisen und Lebenswegen. Orientierung von bildungsdoc für junge Menschen und Eltern." },
    { path: "/videos", label: "Videos", title: "Videos zu High School und Auslandsjahr", description: "Videos vom bildungsdoc-Kanal zu High School, Work & Travel, Sprachreisen, Kurzprogrammen und Orientierung vor dem Auslandsaufenthalt." },
    { path: "/veranstaltungen", label: "Veranstaltungen", title: "Infoabende und Termine in Dresden", description: "Infoabende und Termine von bildungsdoc in Dresden. Persönliche Auslandsberatung im Büro oder online, nur mit Termin." },
    { path: "/kontakt", label: "Kontakt", title: "Kontakt und Beratungstermin in Dresden", description: "Beratungstermin bei bildungsdoc in Dresden oder online anfragen. ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden." },
    { path: "/arbeitswelt-von-morgen", label: "Arbeitswelt", title: "Arbeitswelt von morgen und Sozialkompetenz", description: "Sozialkompetenzen für die Arbeitswelt von morgen. bildungsdoc zeigt, warum Persönlichkeit neben guten Noten zählt." },
    { path: "/blog", label: "Blog", title: "Blog zu Ausland und Persönlichkeit", description: "Texte von bildungsdoc® zu Ausland, Persönlichkeit und der Arbeitswelt von morgen. Orientierung für junge Menschen und Eltern." },
    { path: "/suche", label: "Suche", title: "Programme und Beiträge durchsuchen", description: "Programme, Fragen und Blogbeiträge von bildungsdoc durchsuchen." },
    { path: "/faq", label: "FAQ", title: "FAQ zur Auslandsberatung in Dresden", description: "Fragen von Eltern zu Sicherheit, Gastfamilie, Schule, Heimweh und Rückkehr. Antworten der Auslandsberatung bildungsdoc in Dresden." },
    { path: "/katalog", label: "Katalog", title: "Gratis Katalog zu Ausland und Zukunft", description: "Gratis bildungsdoc® Katalog zu Ausland, Persönlichkeit und Zukunft bestellen oder online lesen. Überblick über Programme und Beratung." },
    { path: "/ablauf", label: "Ablauf", title: "Ablauf der Auslandsberatung in Dresden", description: "So läuft die Auslandsberatung bei bildungsdoc in Dresden oder online: vom ersten Termin bis zur Rückkehr, ohne Zeitdruck." },
    { path: "/ueber-uns", label: "Über uns", title: "bildungsdoc academy Dresden seit 2007", description: "bildungsdoc academy Dresden, gegründet 2007. Persönliche Auslandsberatung seit 2015 im Büro oder online." },
    { path: "/impressum", label: "Impressum", title: "Impressum bildungsdoc academy Dresden", description: "Impressum der bildungsdoc academy Dresden. Anbieter, Kontakt und rechtliche Angaben zum Beratungsbüro." },
    { path: "/datenschutz", label: "Datenschutz", title: "Datenschutz bei bildungsdoc academy", description: "Datenschutzhinweise der bildungsdoc academy. Informationen zur Verarbeitung personenbezogener Daten auf dieser Website." },
  ];
  for (const program of programs) {
    pages.push({
      path: `/programme/${program.slug}`,
      label: program.nav,
      title: program.title,
      description: program.summary,
    });
  }
  for (const page of editorialPages) {
    if (pages.some((item) => item.path === page.href)) continue;
    pages.push({ path: page.href, label: page.title, title: page.title, description: page.description });
  }
  return pages.map((page) => enrichSeoChoice(page));
}

export function defaultSeoForPath(path: string, fallbackTitle: string, fallbackDescription: string): SeoPageChoice {
  const found = builtInSeoPages().find((item) => item.path === path);
  return found ?? enrichSeoChoice({ path, label: fallbackTitle, title: fallbackTitle, description: fallbackDescription });
}

export function analyzePageSeo(seo: PageSeo, fallbackTitle: string, fallbackDescription: string, path: string) {
  const defaults = defaultSeoForPath(path, fallbackTitle, fallbackDescription);
  const title = seo.seoTitle || defaults.title;
  const description = seo.metaDescription || defaults.description;
  const key = (seo.focusKeyphrase || defaults.keyphrase).toLowerCase();
  const slug = foldSeo(path === "/" ? "" : path.replace(/^\//, ""));
  const keySlug = foldSeo(key).replace(/\s+/g, "-");
  const checks = [
    { ok: title.length >= 30 && title.length <= 60, text: `SEO-Titel hat ${title.length} Zeichen, Ziel 30 bis 60.` },
    { ok: description.length >= 120 && description.length <= 156, text: `Meta-Beschreibung hat ${description.length} Zeichen, Ziel 120 bis 156.` },
    { ok: Boolean(key), text: key ? "Fokus-Keyphrase ist gesetzt." : "Fokus-Keyphrase fehlt." },
    { ok: !key || foldSeo(title).includes(foldSeo(key)), text: "Fokus-Keyphrase steht im SEO-Titel." },
    { ok: !key || foldSeo(description).includes(foldSeo(key)), text: "Fokus-Keyphrase steht in der Meta-Beschreibung." },
    { ok: path === "/" || !key || slug.includes(keySlug) || slug.includes(foldSeo(key).replace(/\s+/g, "")), text: "Fokus-Keyphrase steht in der Adresse." },
    { ok: Boolean((seo.geoPlace || DEFAULT_GEO.geoPlace) && (seo.geoRegion || DEFAULT_GEO.geoRegion)), text: "GEO-Ort und Region sind gesetzt." },
    { ok: Boolean(seo.socialTitle || title) && Boolean(seo.socialDescription || description), text: "Social-Titel und Social-Beschreibung sind vorhanden." },
  ];
  return checks;
}

export function isSafeSeoPath(path: string) {
  const clean = (path.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  return clean === "/" || PATH.test(clean);
}
