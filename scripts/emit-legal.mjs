import fs from "node:fs";

const raw = fs.readFileSync("scripts/extract/datenschutz.txt", "utf8").replace(/\r/g, "").trim();
const preface =
  "Diese neu gestaltete Website setzt keine Analyse-Cookies, kein Facebook-Pixel, kein Google Analytics und kein Borlabs-Cookie. Das Beratungsformular öffnet nur das E-Mail-Programm und speichert keine Einträge auf diesem Server. Der folgende Text ist der Wortlaut der Datenschutzhinweise von bildungsdoc.de, letzte Aktualisierung laut Seite: 03.10.2024. Er beschreibt die Datenverarbeitung der Beratung (BDA) und die Werkzeuge der bestehenden Website bildungsdoc.de. Wo der Text Tracker nennt, die hier nicht geladen werden, gilt der einleitende Satz.";

const file = `export const privacyUpdated = "03.10.2024";
export const privacySourceUrl = "https://www.bildungsdoc.de/datenschutz/";
export const privacyPreface = ${JSON.stringify(preface)};
export const privacyPolicy = ${JSON.stringify(raw)};
`;

fs.writeFileSync("lib/legal-text.ts", file);
console.log("bytes", file.length);
