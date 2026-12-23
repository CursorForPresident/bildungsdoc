import { brand, faqIntro, hero, programs, processSteps, guarantees, facts, faq } from "@/lib/site-content";
import { mainNav } from "@/lib/main-nav";
import { programDetails } from "@/lib/program-detail";
import { photos } from "@/lib/photos";

export type CatalogText = { key: string; label: string; group: string; multiline?: boolean };
export type CatalogImage = { key: string; label: string; group: string; current: string };

export function buildTextCatalog(): CatalogText[] {
  const items: CatalogText[] = [
    { key: "brand.name", label: "Markenname", group: "Marke" },
    { key: "brand.tagline", label: "Tagline", group: "Marke" },
    { key: "brand.title", label: "Seitentitel", group: "Marke" },
    { key: "brand.description", label: "Meta-Beschreibung", group: "Marke", multiline: true },
    { key: "brand.cta", label: "CTA lang", group: "Marke", multiline: true },
    { key: "brand.ctaShort", label: "CTA kurz", group: "Marke" },
    { key: "brand.email", label: "E-Mail", group: "Marke" },
    { key: "brand.phoneDisplay", label: "Telefon Anzeige", group: "Marke" },
    { key: "hero.eyebrow", label: "Hero Eyebrow", group: "Startseite" },
    { key: "hero.title", label: "Hero Titel", group: "Startseite", multiline: true },
    { key: "hero.lead", label: "Hero Lead", group: "Startseite", multiline: true },
    { key: "faqIntro.title", label: "FAQ Titel", group: "FAQ" },
    ...faqIntro.paragraphs.map((paragraph, index) => ({
      key: `faqIntro.paragraphs.${index}`,
      label: `FAQ Intro ${index + 1}`,
      group: "FAQ",
      multiline: true,
      // keep paragraph referenced so tree-shake doesn't drop import side effects
      ...(paragraph ? {} : {}),
    })),
    ...faq.map((item, index) => [
      {
        key: `faq.${index}.question`,
        label: `Kurzfrage ${index + 1}`,
        group: "FAQ Kurz",
        multiline: true,
      },
      {
        key: `faq.${index}.answer`,
        label: `Kurzantwort ${index + 1}`,
        group: "FAQ Kurz",
        multiline: true,
      },
    ]).flat(),
    ...processSteps.map((step, index) => [
      { key: `process.${index}.title`, label: `Ablauf ${step.index} Titel`, group: "Ablauf" },
      { key: `process.${index}.text`, label: `Ablauf ${step.index} Text`, group: "Ablauf", multiline: true },
    ]).flat(),
    ...facts.map((fact, index) => [
      { key: `facts.${index}.label`, label: `Fakt ${index + 1} Label`, group: "Fakten" },
      { key: `facts.${index}.value`, label: `Fakt ${index + 1} Wert`, group: "Fakten" },
    ]).flat(),
    ...guarantees.map((_, index) => ({
      key: `guarantees.${index}`,
      label: `Garantie ${index + 1}`,
      group: "Garantien",
      multiline: true,
    })),
    { key: "usaClassic.kicker", label: "USA Classic Kicker", group: "USA Classic" },
    { key: "usaClassic.title", label: "USA Classic Titel", group: "USA Classic", multiline: true },
    { key: "usaClassic.lead", label: "USA Classic Lead", group: "USA Classic", multiline: true },
    { key: "usaClassic.principle.title", label: "Classic-Prinzip Titel", group: "USA Classic" },
    { key: "usaClassic.principle.p1", label: "Classic-Prinzip Absatz 1", group: "USA Classic", multiline: true },
    { key: "usaClassic.principle.p2", label: "Classic-Prinzip Absatz 2", group: "USA Classic", multiline: true },
    { key: "kontakt.eyebrow", label: "Kontakt Dachzeile", group: "Kontakt" },
    { key: "kontakt.title", label: "Kontakt Titel", group: "Kontakt" },
    { key: "kontakt.lead", label: "Kontakt Hinweis", group: "Kontakt", multiline: true },
    { key: "kontakt.address", label: "Kontakt Adresse", group: "Kontakt" },
    { key: "kontakt.mapsLabel", label: "Kontakt Kartenlink", group: "Kontakt" },
    { key: "kontakt.phone", label: "Kontakt Telefon", group: "Kontakt" },
    { key: "kontakt.email", label: "Kontakt E-Mail", group: "Kontakt" },
    { key: "suche.eyebrow", label: "Suche Dachzeile", group: "Suche" },
    { key: "suche.title", label: "Suche Titel", group: "Suche" },
    { key: "suche.lead", label: "Suche Einleitung", group: "Suche", multiline: true },
    { key: "suche.empty", label: "Suche ohne Treffer", group: "Suche", multiline: true },
    { key: "nav.cta", label: "Navigation Button", group: "Navigation" },
    ...mainNav.flatMap((item, index) => [
      { key: `nav.${index}.label`, label: `Navigation ${item.label}`, group: "Navigation" },
      { key: `nav.${index}.href`, label: `Navigation ${item.label} Ziel`, group: "Navigation" },
    ]),
    { key: "footer.note", label: "Fußzeile Hinweis", group: "Fußzeile" },
    { key: "footer.phone", label: "Fußzeile Telefon", group: "Fußzeile" },
    { key: "footer.email", label: "Fußzeile E-Mail", group: "Fußzeile" },
    { key: "footer.copyright", label: "Copyright", group: "Fußzeile" },
    { key: "footer.angebot.title", label: "Fußzeile Angebot", group: "Fußzeile" },
    { key: "footer.lesen.title", label: "Fußzeile Lesen", group: "Fußzeile" },
    { key: "footer.maps", label: "Fußzeile Google Maps", group: "Fußzeile" },
    { key: "footer.impressum", label: "Fußzeile Impressum", group: "Fußzeile" },
    { key: "footer.datenschutz", label: "Fußzeile Datenschutz", group: "Fußzeile" },
  ];

  for (const program of programs) {
    items.push(
      { key: `program.${program.slug}.title`, label: `${program.nav} Titel`, group: "Programme" },
      { key: `program.${program.slug}.summary`, label: `${program.nav} Summary`, group: "Programme", multiline: true },
      { key: `program.${program.slug}.kicker`, label: `${program.nav} Kicker`, group: "Programme" },
    );
    program.paragraphs.forEach((_, index) => {
      items.push({
        key: `program.${program.slug}.paragraphs.${index}`,
        label: `${program.nav} Absatz ${index + 1}`,
        group: "Programme",
        multiline: true,
      });
    });
    const detail = programDetails[program.slug];
    if (!detail) continue;
    items.push(
      { key: `detail.${program.slug}.lead`, label: `${program.nav} Lead`, group: "Programm-Details", multiline: true },
      { key: `detail.${program.slug}.daily`, label: `${program.nav} Alltag`, group: "Programm-Details", multiline: true },
      { key: `detail.${program.slug}.care`, label: `${program.nav} Betreuung`, group: "Programm-Details", multiline: true },
    );
    detail.highlights.forEach((_, index) => {
      items.push({
        key: `detail.${program.slug}.highlights.${index}`,
        label: `${program.nav} Überblick ${index + 1}`,
        group: "Programm-Details",
        multiline: true,
      });
    });
    detail.requirements.forEach((req, index) => {
      items.push(
        {
          key: `detail.${program.slug}.requirements.${index}.label`,
          label: `${program.nav} Vor. Label ${index + 1}`,
          group: "Programm-Details",
        },
        {
          key: `detail.${program.slug}.requirements.${index}.text`,
          label: `${program.nav} Vor. Text ${index + 1}`,
          group: "Programm-Details",
          multiline: true,
        },
      );
      void req;
    });
    detail.phases.forEach((phase, index) => {
      items.push(
        { key: `detail.${program.slug}.phases.${index}.when`, label: `${program.nav} Phase ${index + 1} Wann`, group: "Programm-Details" },
        { key: `detail.${program.slug}.phases.${index}.title`, label: `${program.nav} Phase ${index + 1} Titel`, group: "Programm-Details" },
        {
          key: `detail.${program.slug}.phases.${index}.text`,
          label: `${program.nav} Phase ${index + 1} Text`,
          group: "Programm-Details",
          multiline: true,
        },
      );
      void phase;
    });
  }

  void brand;
  void hero;
  return items;
}

export function buildImageCatalog(): CatalogImage[] {
  return [
    { key: "brand.logo", label: "Logo", group: "Bilder", current: brand.logo.src },
    { key: "hero.image", label: "Hero Hauptbild", group: "Bilder", current: hero.image.src },
    ...hero.sides.map((photo, index) => ({
      key: `hero.sides.${index}`,
      label: `Hero Seite ${index + 1}`,
      group: "Bilder",
      current: photo.src,
    })),
    ...Object.entries(photos).map(([name, photo]) => ({
      key: `photos.${name}`,
      label: `Foto ${name}`,
      group: "Bilder",
      current: photo.src,
    })),
    ...programs.map((program) => ({
      key: `program.${program.slug}.image`,
      label: `Programm ${program.nav}`,
      group: "Bilder",
      current: program.image.src,
    })),
    {
      key: "usaClassic.heroImage",
      label: "USA Classic Kopfbild",
      group: "Bilder",
      current: photos.schoolBus.src,
    },
    {
      key: "usaClassic.principleImage",
      label: "Classic-Prinzip Bild",
      group: "Bilder",
      current: photos.familyDinner.src,
    },
  ];
}

export function defaultTextValue(key: string): string {
  const parts = key.split(".");
  if (parts[0] === "brand") {
    const value = brand[parts[1] as keyof typeof brand];
    return typeof value === "string" ? value : "";
  }
  if (parts[0] === "hero") {
    const value = hero[parts[1] as keyof typeof hero];
    return typeof value === "string" ? value : "";
  }
  if (key.startsWith("faqIntro.paragraphs.")) return faqIntro.paragraphs[Number(parts[2])] ?? "";
  if (key === "faqIntro.title") return faqIntro.title;
  if (key.startsWith("faq.") && parts[2] === "question") return faq[Number(parts[1])]?.question ?? "";
  if (key.startsWith("faq.") && parts[2] === "answer") return faq[Number(parts[1])]?.answer ?? "";
  if (key.startsWith("process.") && parts[2] === "title") return processSteps[Number(parts[1])]?.title ?? "";
  if (key.startsWith("process.") && parts[2] === "text") return processSteps[Number(parts[1])]?.text ?? "";
  if (key.startsWith("facts.") && parts[2] === "label") return facts[Number(parts[1])]?.label ?? "";
  if (key.startsWith("facts.") && parts[2] === "value") return facts[Number(parts[1])]?.value ?? "";
  if (key.startsWith("guarantees.")) return guarantees[Number(parts[1])] ?? "";
  if (parts[0] === "program") {
    const program = programs.find((item) => item.slug === parts[1]);
    if (!program) return "";
    if (parts[2] === "title") return program.title;
    if (parts[2] === "summary") return program.summary;
    if (parts[2] === "kicker") return program.kicker;
    if (parts[2] === "paragraphs") return program.paragraphs[Number(parts[3])] ?? "";
  }
  if (parts[0] === "detail") {
    const detail = programDetails[parts[1]];
    if (!detail) return "";
    if (parts[2] === "lead") return detail.lead;
    if (parts[2] === "daily") return detail.daily;
    if (parts[2] === "care") return detail.care;
    if (parts[2] === "highlights") return detail.highlights[Number(parts[3])] ?? "";
    if (parts[2] === "requirements") {
      const req = detail.requirements[Number(parts[3])];
      if (!req) return "";
      return parts[4] === "label" ? req.label : req.text;
    }
    if (parts[2] === "phases") {
      const phase = detail.phases[Number(parts[3])];
      if (!phase) return "";
      if (parts[4] === "when") return phase.when;
      if (parts[4] === "title") return phase.title;
      return phase.text;
    }
  }
  const extraDefaults: Record<string, string> = {
    "kontakt.eyebrow": "Kontakt",
    "kontakt.title": "Beratungstermin buchen",
    "kontakt.lead": "Kostenfreie Beratungen nur mit Terminvereinbarung, im Büro Dresden oder online.",
    "kontakt.address": "ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden",
    "kontakt.mapsLabel": "Google Maps",
    "kontakt.phone": brand.phoneDisplay,
    "kontakt.email": brand.email,
    "suche.eyebrow": "Suche",
    "suche.title": "Seite durchsuchen",
    "suche.lead": "Die Suche findet Programme, redaktionelle Seiten, Fragen und Blogbeiträge.",
    "suche.empty": "Keine Treffer. Andere Wörter versuchen oder direkt einen Termin anfragen.",
    "nav.cta": "Beratungstermin buchen ->",
    "footer.note": "Büro Dresden oder online.",
    "footer.phone": brand.phoneDisplay,
    "footer.email": brand.email,
    "footer.copyright": `Copyright © 2007-${new Date().getFullYear()} bildungsdoc®`,
    "footer.angebot.title": "Angebot",
    "footer.lesen.title": "Lesen",
    "footer.maps": "Google Maps",
    "footer.impressum": "Impressum",
    "footer.datenschutz": "Datenschutz",
  };
  if (key.startsWith("nav.") && key.endsWith(".label")) return mainNav[Number(parts[1])]?.label ?? "";
  if (key.startsWith("nav.") && key.endsWith(".href")) return mainNav[Number(parts[1])]?.href ?? "";
  if (extraDefaults[key]) return extraDefaults[key];
  const usaClassicDefaults: Record<string, string> = {
    "usaClassic.kicker": "SCHÜLERAUSTAUSCH · HIGH SCHOOL USA",
    "usaClassic.title": "USA Classic – Dein High-School-Jahr in den USA.",
    "usaClassic.lead":
      "Du verbringst das Jahr an einer High School und in einer Gastfamilie, die ohne Bezahlung aufnimmt. Die Familie zählt mehr als der Ort, die Beratung machst du in Dresden oder online.",
    "usaClassic.principle.title": "Das Classic-Prinzip",
    "usaClassic.principle.p1":
      "USA Classic ist der Weg, solange die Schule noch läuft. Die Gastfamilie nimmt ohne Bezahlung auf, Schulgebühren verlangt dieses Modell nicht.",
    "usaClassic.principle.p2":
      "Eine Region lässt sich oft nennen, eine Garantie gibt es nicht. Liegt dort keine Familie, wird im Land platziert. Select heißt Wunschschule und damit die Region.",
  };
  return usaClassicDefaults[key] ?? "";
}
