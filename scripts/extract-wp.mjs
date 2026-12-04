import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const pages = JSON.parse(
  fs.readFileSync(path.join(os.tmpdir(), "bd", "pages.json"), "utf8"),
);

const want = new Set([
  "home",
  "schueleraustausch",
  "auslandsberatung",
  "kontakt",
  "kurzprogramme-im-ausland-2",
  "work-and-travel-auslandsjahr",
  "freiwilligenarbeit",
  "schuelersprachreisen",
  "auslandspraktikum",
  "studium-oder-ausbildung",
  "sprachreisen-fuer-erwachsene-2",
  "arbeitswelt-von-morgen",
  "katalog",
  "fragen-antworten",
  "impressum",
  "datenschutz",
  "bildungsdoc-philosophie",
  "auslandsjahr-auszeit",
  "auslandsfoerderung",
  "au-pair",
  "auslandsjahr-nach-dem-abitur",
  "beratung-schueleraustausch",
  "preise-schuelersprachreisen",
  "preisliste-high-school-schueleraustausch",
  "auslandsversicherungen",
  "sitemap-de",
]);

function decode(s) {
  return s
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&#038;/g, "&")
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8230;/g, "…")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function text(html) {
  return decode(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|h1|h2|h3|h4|li|tr)>/gi, "\n")
      .replace(/<li[^>]*>/gi, "- ")
      .replace(/<[^>]+>/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]{2,}/g, " ")
      .trim(),
  );
}

function imgs(html) {
  const set = new Set();
  const re = /https?:\/\/www\.bildungsdoc\.de\/wp-content\/uploads\/[^"'\\\s)]+/g;
  let m;
  while ((m = re.exec(html))) {
    set.add(decode(m[0]).split("?")[0]);
  }
  return [...set];
}

const out = [];
const imageIndex = [];
for (const p of pages) {
  const html = p.content?.rendered || "";
  const images = imgs(html + (p.excerpt?.rendered || ""));
  imageIndex.push({ slug: p.slug, title: decode(p.title.rendered), images });
  if (!want.has(p.slug)) continue;
  out.push(
    `\n\n========== ${p.slug} | ${decode(p.title.rendered)} | ${p.link} ==========\n`,
  );
  out.push("IMAGES:\n" + images.join("\n"));
  out.push("\nTEXT:\n" + text(html));
}

const dir = path.join(os.tmpdir(), "bd");
fs.writeFileSync(path.join(dir, "extract.txt"), out.join("\n"), "utf8");
fs.writeFileSync(
  path.join(dir, "all-images.json"),
  JSON.stringify(imageIndex.filter((x) => x.images.length), null, 2),
);
console.log("pages", pages.length, "extract chars", out.join("\n").length);
console.log(
  "pages with images",
  imageIndex.filter((x) => x.images.length).length,
);
