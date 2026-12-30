import { audiences, brand, faqIntro, hero, programs, processSteps, guarantees, facts, faq } from "@/lib/site-content";
import { mainNav } from "@/lib/main-nav";
import { programDetails } from "@/lib/program-detail";
import { photos } from "@/lib/photos";
import { editorialPages } from "@/lib/editorial-pages";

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
    ...audiences.flatMap((audience, index) => [
      { key: `home.audiences.${index}.points.title`, label: `${audience.title} Weitere Punkte Titel`, group: "Startseite" },
      ...audience.points.map((_, pointIndex) => ({
        key: `home.audiences.${index}.points.${pointIndex}`,
        label: `${audience.title} Punkt ${pointIndex + 1}`,
        group: "Startseite",
        multiline: true,
      })),
    ]),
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
    { key: "detail.usa-classic.extra.0", label: "USA Classic Freitext 1", group: "USA Classic", multiline: true },
    { key: "detail.usa-classic.extra.1", label: "USA Classic Freitext 2", group: "USA Classic", multiline: true },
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
    { key: "nav.cta.href", label: "Navigation Button Ziel", group: "Navigation" },
    ...mainNav.flatMap((item, index) => [
      { key: `nav.${index}.label`, label: `Navigation ${item.label}`, group: "Navigation" },
      { key: `nav.${index}.href`, label: `Navigation ${item.label} Ziel`, group: "Navigation" },
      ...(item.children ?? []).flatMap((child, childIndex) => [
        { key: `nav.${index}.child.${childIndex}.label`, label: `Navigation ${item.label} · ${child.label}`, group: "Navigation" },
        { key: `nav.${index}.child.${childIndex}.href`, label: `Navigation ${item.label} · ${child.label} Ziel`, group: "Navigation" },
        ...(child.children ?? []).flatMap((grand, grandIndex) => [
          { key: `nav.${index}.child.${childIndex}.grand.${grandIndex}.label`, label: `Navigation ${item.label} · ${child.label} · ${grand.label}`, group: "Navigation" },
          { key: `nav.${index}.child.${childIndex}.grand.${grandIndex}.href`, label: `Navigation ${item.label} · ${child.label} · ${grand.label} Ziel`, group: "Navigation" },
        ]),
      ]),
    ]),
    { key: "footer.legalName", label: "Fußzeile Name", group: "Fußzeile" },
    { key: "footer.note", label: "Fußzeile Hinweis", group: "Fußzeile" },
    { key: "footer.address", label: "Fußzeile Adresse", group: "Fußzeile" },
    { key: "footer.street", label: "Fußzeile Straße", group: "Fußzeile" },
    { key: "footer.city", label: "Fußzeile Ort", group: "Fußzeile" },
    { key: "footer.phone", label: "Fußzeile Telefon", group: "Fußzeile" },
    { key: "footer.email", label: "Fußzeile E-Mail", group: "Fußzeile" },
    { key: "home.programs.lead", label: "Programme Lead", group: "Startseite", multiline: true },
    { key: "home.programs.afterSchool", label: "Nach der Schulzeit", group: "Startseite" },
    { key: "footer.copyright", label: "Copyright", group: "Fußzeile" },
    { key: "footer.angebot.title", label: "Fußzeile Angebot", group: "Fußzeile" },
    { key: "footer.lesen.title", label: "Fußzeile Lesen", group: "Fußzeile" },
    { key: "footer.kontakt.title", label: "Fußzeile Kontakt", group: "Fußzeile" },
    { key: "footer.social.whatsapp.href", label: "Fußzeile WhatsApp", group: "Fußzeile" },
    { key: "footer.social.facebook.href", label: "Fußzeile Facebook", group: "Fußzeile" },
    { key: "footer.social.x.href", label: "Fußzeile X", group: "Fußzeile" },
    { key: "impressum.note", label: "Impressum Hinweis", group: "Impressum" },
    { key: "footer.maps", label: "Fußzeile Google Maps", group: "Fußzeile" },
    { key: "footer.impressum", label: "Fußzeile Impressum", group: "Fußzeile" },
    { key: "footer.datenschutz", label: "Fußzeile Datenschutz", group: "Fußzeile" },
    { key: "notFound.title", label: "404 Titel", group: "Seiten" },
    { key: "notFound.cta", label: "404 Button", group: "Seiten" },
    { key: "cms.page.loading", label: "Seite laden", group: "Seiten" },
    { key: "embed.notice", label: "Einbettung Hinweis", group: "Einbettung", multiline: true },
    { key: "embed.consent", label: "Einbettung Einwilligung", group: "Einbettung" },
    { key: "embed.load", label: "Einbettung laden", group: "Einbettung" },
    { key: "gallery.prev", label: "Bildstrecke zurück", group: "Startseite" },
    { key: "gallery.next", label: "Bildstrecke weiter", group: "Startseite" },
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
    items.push(
      { key: `detail.${program.slug}.extra.0`, label: `${program.nav} Freitext 1`, group: "Programm-Details", multiline: true },
      { key: `detail.${program.slug}.extra.1`, label: `${program.nav} Freitext 2`, group: "Programm-Details", multiline: true },
    );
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

  for (const page of editorialPages) {
    const key = page.href.replace(/^\//, "").replace(/\//g, ".");
    items.push(
      { key: `${key}.extra.0`, label: `${page.title} Freitext 1`, group: "Infoseiten", multiline: true },
      { key: `${key}.extra.1`, label: `${page.title} Freitext 2`, group: "Infoseiten", multiline: true },
    );
  }

  const editorialKeys = new Set(editorialPages.map((page) => page.href.replace(/^\//, "").replace(/\//g, ".")));
  for (const [prefix, label] of [
    ["ablauf", "Ablauf"],
    ["faq", "FAQ"],
    ["about", "Über uns"],
    ["podcast", "Podcast"],
    ["videos", "Videos"],
    ["katalog", "Katalog"],
  ] as const) {
    if (editorialKeys.has(prefix)) continue;
    items.push(
      { key: `${prefix}.extra.0`, label: `${label} Freitext 1`, group: "Infoseiten", multiline: true },
      { key: `${prefix}.extra.1`, label: `${label} Freitext 2`, group: "Infoseiten", multiline: true },
    );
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
    "nav.cta.href": "/kontakt",
    "blocks.readingPrefix": "Lesezeit ca.",
    "blocks.readingSuffix": "Min.",
    "blocks.toc": "Inhalt",
    "blocks.embedNotice": "DSGVO-Hinweis: Diese Seite enthält Einbettungen",
    "blocks.embedNoticeTail": "Bitte nur freigegebene Dienste verwenden.",
    "footer.phoneHref": "tel:+493512543405",
    "footer.maps.href": "https://www.google.com/maps/place/bildungsdoc%C2%AE+academy/@51.0532249,13.7798566,15z",
    "footer.legalName": brand.legalName,
    "footer.note": "Büro Dresden oder online.",
    "footer.address": "ABAKUS BC, Blasewitzer Straße 41, 01307 Dresden",
    "footer.street": "ABAKUS BC, Blasewitzer Straße 41",
    "footer.city": "01307 Dresden",
    "footer.phone": "+49 (0) 351 – 25 43 405",
    "home.programs.lead":
      "Stärke deine Persönlichkeit. Entfalte dein Potenzial. Entwickle die 10 Zukunftskompetenzen, die dir neue Perspektiven eröffnen.",
    "home.programs.afterSchool": "Nach der Schulzeit",
    "footer.email": brand.email,
    "footer.copyright": "Copyright © 2007-2027 bildungsdoc®",
    "footer.angebot.title": "Angebot",
    "footer.lesen.title": "Lesen",
    "footer.kontakt.title": "Kontakt",
    "footer.social.whatsapp.href": "https://wa.me/4915771720859",
    "footer.social.facebook.href": "https://www.facebook.com/bildungsdoc",
    "footer.social.x.href": "https://x.com/bildungsdoc",
    "impressum.note": "Rechtliche Angaben für bildungsdoc® academy Dresden. Die aktuelle Seite ist /impressum.",
    "footer.maps": "Google Maps",
    "footer.impressum": "Impressum",
    "footer.datenschutz": "Datenschutz",
    "notFound.title": "Seite nicht gefunden",
    "notFound.cta": "Zur Startseite",
    "cms.page.loading": "Seite wird geladen …",
    "site.imageEmpty": "Noch kein Bild",
    "embed.empty": "Noch keine Einbettungsadresse.",
    "embed.invalid": "Diese Adresse kann nicht eingebettet werden. Erlaubt sind YouTube, Vimeo und OpenStreetMap.",
    "embed.gdpr": "DSGVO-Hinweis: Diese Einbettung ({host}) ist noch nicht freigegeben. Bitte nur freigegebene Dienste verwenden.",
    "embed.notice": "Dieser Inhalt kommt von {host}. Beim Laden wird Ihre IP-Adresse an den Anbieter übermittelt.",
    "embed.consent": "Ich bin einverstanden, dass Inhalte von {host} geladen werden.",
    "embed.load": "Inhalt laden",
    "blog.share.whatsapp": "WhatsApp",
    "blog.share.facebook": "Facebook",
    "blog.share.x": "X",
    "gallery.prev": "‹",
    "gallery.next": "›",
    "gallery.prevLabel": "Vorheriges Bild",
    "gallery.nextLabel": "Nächstes Bild",
    "form.guard.checkError": "Bitte die Aufgabe prüfen.",
    "form.contact.privacyLink.href": "/datenschutz",
    "form.catalog.privacyLink.href": "/datenschutz",
  };
  if (key.startsWith("nav.") && parts[2] === "child") {
    const child = mainNav[Number(parts[1])]?.children?.[Number(parts[3])];
    if (parts[4] === "grand") {
      const grand = child?.children?.[Number(parts[5])];
      if (parts[6] === "label") return grand?.label ?? "";
      if (parts[6] === "href") return grand?.href ?? "";
    }
    if (parts[4] === "label") return child?.label ?? "";
    if (parts[4] === "href") return child?.href ?? "";
  }
  if (key === "nav.cta.href") return "/kontakt";
  if (key.startsWith("nav.") && key.endsWith(".label")) return mainNav[Number(parts[1])]?.label ?? "";
  if (key.startsWith("nav.") && key.endsWith(".href")) return mainNav[Number(parts[1])]?.href ?? "";
  if (parts[0] === "home" && parts[1] === "audiences" && parts[3] === "points") {
    if (parts[4] === "title") return "Weitere Punkte";
    if (parts[4] === "count") return String(audiences[Number(parts[2])]?.points.length ?? 0);
    return audiences[Number(parts[2])]?.points[Number(parts[4])] ?? "";
  }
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
