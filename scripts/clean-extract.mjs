import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const pages = JSON.parse(
  fs.readFileSync(path.join(os.tmpdir(), "bd", "pages.json"), "utf8"),
);

function decode(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

const slugs = [
  "schueleraustausch",
  "schuelersprachreisen",
  "auslandsjahr-nach-dem-abitur",
  "auslandsjahr-auszeit",
  "work-and-travel-auslandsjahr",
  "freiwilligenarbeit",
  "auslandspraktikum",
  "sprachreisen-fuer-erwachsene-2",
  "kurzprogramme-im-ausland-2",
  "au-pair",
  "studium-oder-ausbildung",
  "auslandsfoerderung",
  "arbeitswelt-von-morgen",
  "bildungsdoc-philosophie",
  "katalog",
  "datenschutz",
];

const lines = [];
for (const slug of slugs) {
  const p = pages.find((x) => x.slug === slug);
  if (!p) {
    lines.push(`MISSING ${slug}`);
    continue;
  }
  const html = p.content?.rendered || "";
  const headings = [...html.matchAll(/text="([^"]+)"/g)].map((m) =>
    decode(m[1]).replace(/\\"/g, '"'),
  );
  const paras = [...html.matchAll(/\[vc_column_text[^\]]*\]([\s\S]*?)\[\/vc_column_text\]/g)].map(
    (m) =>
      decode(m[1])
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<li[^>]*>/gi, "\n- ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\[\/?vc_[^\]]*\]/g, " ")
        .replace(/[ \t]{2,}/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim(),
  );
  const imgs = [
    ...new Set(
      [...html.matchAll(/https?:\/\/www\.bildungsdoc\.de\/wp-content\/uploads\/[^"'\\\s)]+/g)].map(
        (m) => decode(m[0]).split("?")[0],
      ),
    ),
  ];
  lines.push(`\n##### ${slug} | ${decode(p.title.rendered)} | ${p.link}`);
  lines.push("HEADINGS:");
  headings.slice(0, 25).forEach((h) => lines.push("- " + h));
  lines.push("PARAS:");
  paras.slice(0, 6).forEach((para, i) => lines.push(`(${i}) ${para.slice(0, 900)}\n`));
  lines.push("IMGS: " + imgs.filter((u) => !u.includes("hinweis")).join(" | "));
}

const datenschutz = pages.find((x) => x.slug === "datenschutz");
const legal = decode(datenschutz.content.rendered)
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<br\s*\/?>/gi, "\n")
  .replace(/<\/(p|h1|h2|h3|li)>/gi, "\n")
  .replace(/<li[^>]*>/gi, "- ")
  .replace(/<h2[^>]*>/gi, "\n## ")
  .replace(/<h3[^>]*>/gi, "\n### ")
  .replace(/<[^>]+>/g, " ")
  .replace(/\[\/?vc_[^\]]*\]/g, " ")
  .replace(/[ \t]{2,}/g, " ")
  .replace(/\n{3,}/g, "\n\n")
  .trim();

const outDir = "C:/Users/leoka/Desktop/bildungsdoc.de/scripts/extract";
fs.writeFileSync(path.join(outDir, "programs.txt"), lines.join("\n"), "utf8");
fs.writeFileSync(path.join(outDir, "datenschutz.txt"), legal, "utf8");
console.log("programs", lines.join("\n").length, "datenschutz", legal.length);
