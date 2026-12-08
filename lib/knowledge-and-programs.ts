export type ProgramId =
  | "usa-classic"
  | "auslandsjahr"
  | "schuelersprachreisen"
  | "kurzprogramme"
  | "work-and-travel"
  | "freiwilligenarbeit"
  | "allgemein";

export type AudienceId = "schueler" | "eltern" | "alle";

export type TopicId =
  | "ablauf"
  | "schule"
  | "gastfamilie"
  | "reisen"
  | "regionswahl"
  | "sicherheit-eltern"
  | "kosten-foerderung"
  | "bewerbung-visum";

export type KnowledgeItem = {
  id: string;
  question: string;
  answer: string;
  bullets: string[];
  keywords: string[];
  program: ProgramId;
  audience: AudienceId;
  topic: TopicId;
  required?: boolean;
};

export const programOptions: { id: ProgramId | "alle"; label: string }[] = [
  { id: "alle", label: "Alle Programme" },
  { id: "usa-classic", label: "USA Classic" },
  { id: "auslandsjahr", label: "Auslandsjahr" },
  { id: "schuelersprachreisen", label: "Sprachreise" },
  { id: "kurzprogramme", label: "Kurzprogramme" },
  { id: "work-and-travel", label: "Work & Travel" },
  { id: "freiwilligenarbeit", label: "Freiwilligenarbeit" },
  { id: "allgemein", label: "Allgemein" },
];

export const topicOptions: { id: TopicId | "alle"; label: string }[] = [
  { id: "alle", label: "Alle Themen" },
  { id: "ablauf", label: "Ablauf" },
  { id: "schule", label: "Schule" },
  { id: "gastfamilie", label: "Gastfamilie" },
  { id: "reisen", label: "Reisen" },
  { id: "regionswahl", label: "Regionswahl" },
  { id: "sicherheit-eltern", label: "Eltern" },
  { id: "kosten-foerderung", label: "Förderung" },
  { id: "bewerbung-visum", label: "Bewerbung" },
];

export const quickTags: { id: string; label: string; topic?: TopicId; program?: ProgramId; keyword?: string }[] = [
  { id: "wechsel", label: "Gastfamilie wechseln", topic: "gastfamilie", keyword: "wechsel" },
  { id: "reisen", label: "Reisen", topic: "reisen" },
  { id: "schule", label: "Schule", topic: "schule" },
  { id: "region", label: "Regionswahl", topic: "regionswahl" },
  { id: "eltern", label: "Eltern", topic: "sicherheit-eltern" },
  { id: "visum", label: "Visum", topic: "bewerbung-visum", keyword: "visum" },
  { id: "sprachreise", label: "Sprachreise", program: "schuelersprachreisen" },
  { id: "wat", label: "Work & Travel", program: "work-and-travel" },
];

export type ProfileId = Exclude<ProgramId, "allgemein">;

export const programProfiles: {
  id: ProfileId;
  title: string;
  highlighted?: boolean;
  badge: string;
  what: string;
  where: string;
  how: string[];
}[] = [
  {
    id: "usa-classic",
    title: "USA Classic",
    highlighted: true,
    badge: "Während der Schulzeit",
    what: "High School in den USA, Gastfamilie ohne Bezahlung. Empfohlen, solange die Schule läuft, mit 15 bis 17 Jahren.",
    where: "USA. Die Region ist ohne Garantie, Select heißt Wunschschule.",
    how: [
      "Beratung in Dresden oder online, dann der Veranstalter.",
      "4–8 Wochen, Term, Semester oder Schuljahr.",
      "Mentorin vor Ort und eine Hotline.",
    ],
  },
  {
    id: "auslandsjahr",
    title: "Auslandsjahr",
    highlighted: true,
    badge: "Nach dem Abi",
    what: "Nach dem Abi: 1, 3, 6 oder 12 Monate. Orientierung vor Studium oder Ausbildung, kein Schuljahr wie USA Classic.",
    where: "Kein festes Land. Praktika: Europa, USA, Kanada, Ozeanien.",
    how: [
      "Work & Travel, Freiwilligenarbeit, Praktikum oder Sprache.",
      "Bei den meisten Wegen flexible Starttermine.",
      "Kein Au Pair. Nach der Rückkehr bleibt die Beratung da.",
    ],
  },
  {
    id: "schuelersprachreisen",
    title: "Schülersprachreisen",
    badge: "11–20 Jahre",
    what: "Wenige Wochen Sprache, für 11 bis 20 Jahre. Vormittags vier Stunden Unterricht, Englisch den restlichen Tag.",
    where: "Eine Länderliste steht auf der Seite nicht. Das Zielland klärt der Termin.",
    how: [
      "Unterkunft je nach Alter, auch in einer Gastfamilie.",
      "Nach zwei bis drei Wochen fällt das Sprechen leichter.",
    ],
  },
  {
    id: "kurzprogramme",
    title: "Kurzprogramme",
    badge: "Ab einer Woche",
    what: "Tour, College, Praktikum, Sommer-High-School oder Sprachkurs. Oft in den Ferien oder zwischen Abi und Studium.",
    where: "Ein festes Länderpaket nennt die Seite nicht.",
    how: [
      "Touren 12 bis 35 Tage, Kurse ab einer Woche.",
      "Schule 4 bis 8 Wochen, Colleges 2 bis 12 Monate.",
      "Gastfamilie oder Wohnheim, Notfallkontakt rund um die Uhr.",
    ],
  },
  {
    id: "work-and-travel",
    title: "Work & Travel",
    badge: "Nach der Schulzeit",
    what: "Plan aus dem Gespräch, kein starres Paket. Meist 18 bis 30 Jahre, Kanada und Australien unter Bedingungen bis 35.",
    where: "Beliebt sind Kanada und Australien. Visum-Beispiele: Neuseeland und Japan.",
    how: [
      "Bezahlte Arbeit und Sprachpraxis vor Ort.",
      "Zwei zertifizierte Partner in Bewerbung, Organisation und Gastland.",
      "Beratung in Dresden oder online, ohne Entscheidungsdruck.",
    ],
  },
  {
    id: "freiwilligenarbeit",
    title: "Freiwilligenarbeit",
    badge: "Ab etwa zwei Wochen",
    what: "Soziale, ökologische oder Bildungsprojekte, ab etwa zwei Wochen. Die Passung folgt den Stärken, nicht nur dem Ziel.",
    where: "Genannt werden Dorfschule, Wildtiere und Meeresschutz. Eine Länderliste steht nicht auf der Seite.",
    how: [
      "Keine vorgefertigten Projekte von der Stange.",
      "Für Schüler und nach dem Abi.",
      "Notfall, Versicherung und Unterkunft klärt der Termin.",
    ],
  },
];

export const adviceCards: {
  id: ProgramId;
  title: string;
  kicker: string;
  text: string;
  recommended?: boolean;
  moreHref?: string;
}[] = [
  {
    id: "usa-classic",
    title: "USA Classic",
    kicker: "Empfohlen während der Schulzeit",
    text: "High School und Gastfamilie ohne Bezahlung. Beratung in Dresden oder online.",
    recommended: true,
  },
  {
    id: "schuelersprachreisen",
    title: "Schülersprachreisen",
    kicker: "11–20 Jahre",
    text: "Wenige Wochen Sprachalltag, oft mit Gastfamilie. Der kürzere Einstieg vor einem Schuljahr.",
    moreHref: "/programme/schuelersprachreisen",
  },
  {
    id: "kurzprogramme",
    title: "Kurzprogramme",
    kicker: "Ab einer Woche",
    text: "Schnuppern: Sprachkurs, Sommer-High-School, Praktikum oder Freiwilligenarbeit.",
    moreHref: "/programme/kurzprogramme",
  },
  {
    id: "auslandsjahr",
    title: "Auslandsjahr",
    kicker: "Nach dem Abi",
    text: "1, 3, 6 oder 12 Monate. Work & Travel, Freiwilligenarbeit, Praktikum oder Sprache.",
    moreHref: "/programme/auslandsjahr",
  },
  {
    id: "work-and-travel",
    title: "Work & Travel",
    kicker: "Nach der Schulzeit",
    text: "Arbeiten und reisen nach Plan aus dem Gespräch, kein starres Paket.",
    moreHref: "/programme/work-and-travel",
  },
  {
    id: "freiwilligenarbeit",
    title: "Freiwilligenarbeit",
    kicker: "Ab etwa zwei Wochen",
    text: "Soziale, ökologische oder Bildungsprojekte. Die Passung kommt vor dem Reiseziel.",
    moreHref: "/programme/freiwilligenarbeit",
  },
];

const item = (
  partial: KnowledgeItem,
): KnowledgeItem => partial;

export const knowledge: KnowledgeItem[] = [
  item({
    id: "reisen-classic",
    required: true,
    question: "Kann ich während USA Classic reisen?",
    answer: "Einen Reiseplan veröffentlicht die Schüleraustausch-Seite nicht. Der Rahmen ist High School und Gastfamilie.",
    bullets: ["Kein öffentlicher Reiseablauf.", "Schule und Gastfamilie sind der Aufenthalt.", "Ob und wann Reisen möglich sind, klärt der Termin."],
    keywords: ["reisen", "reise", "urlaub", "wochenende"],
    program: "usa-classic",
    audience: "schueler",
    topic: "reisen",
  }),
  item({
    id: "schule-noten",
    required: true,
    question: "Welche Noten brauche ich für die High School?",
    answer: "Ausdauer und Lernwille zählen, kein Einserschnitt. Anerkennung klärt die Schule.",
    bullets: ["Mindestens drei Jahre Englisch.", "Freistellung nur ohne Versetzungsgefährdung.", "Vor der Bewerbung mit der Schule sprechen."],
    keywords: ["schule", "noten", "zensuren", "englisch", "freistellung"],
    program: "usa-classic",
    audience: "schueler",
    topic: "schule",
  }),
  item({
    id: "wechsel",
    required: true,
    question: "Was passiert, wenn die Gastfamilie nicht passt?",
    answer: "Zuerst reden, die Mentorin vermittelt. Ein Wechsel ist die letzte Option.",
    bullets: ["Die Mentorin ist die erste Ansprechpartnerin.", "Am Anfang liegt es nicht immer an der Familie.", "Den Einzelfall klärt der Termin."],
    keywords: ["wechsel", "gastfamilie", "konflikt", "chemie"],
    program: "usa-classic",
    audience: "eltern",
    topic: "gastfamilie",
  }),
  item({
    id: "regionswahl",
    required: true,
    question: "Was unterscheidet Classic von der Regionswahl?",
    answer: "Regionswahl oft gegen Aufpreis, ohne Garantie. Sonst Platzierung im Land.",
    bullets: ["Ohne Familie: Aufpreis zurück, Platzierung im Land.", "Select heißt Wunschschule und damit Region.", "Die Familie gilt als wichtiger als der Ort."],
    keywords: ["regionswahl", "region", "select", "bundesstaat", "ort"],
    program: "usa-classic",
    audience: "eltern",
    topic: "regionswahl",
  }),
  item({
    id: "sicherheit",
    required: true,
    question: "Wie ist die Betreuung für Eltern beschrieben?",
    answer: "Geprüfte Familien, Betreuer, Hotline und Versicherung. Kein Zusatzversprechen.",
    bullets: ["Kranken-, Unfall- und Haftpflichtschutz ist genannt.", "Ein Wechsel folgt erst nach Gesprächen.", "Konkrete Sorgen gehören in den Termin."],
    keywords: ["eltern", "sicherheit", "hotline", "versicherung", "betreuung"],
    program: "usa-classic",
    audience: "eltern",
    topic: "sicherheit-eltern",
  }),
  item({
    id: "weitere",
    required: true,
    question: "Welche Programme gibt es neben USA Classic?",
    answer: "Sprachreise, Kurzprogramm, Auslandsjahr, Work & Travel, Freiwilligenarbeit.",
    bullets: ["Sprachreisen: 11 bis 20 Jahre.", "Auslandsjahr: nach dem Abi.", "Work & Travel ist kein starres Paket."],
    keywords: ["programme", "sprachreise", "work", "travel", "kurz"],
    program: "allgemein",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "was-classic",
    question: "Was ist USA Classic?",
    answer: "Der empfohlene Weg im Schüleraustausch: ein High-School-Aufenthalt in den USA mit Gastfamilie ohne Bezahlung.",
    bullets: ["Beratung in Dresden oder online.", "Keine Schulwahl in der Classic-Beschreibung.", "Select ist der Weg über die Wunschschule."],
    keywords: ["classic", "high school", "usa", "empfohlen"],
    program: "usa-classic",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "alter",
    question: "Wie alt muss ich sein?",
    answer: "15 bis 17 Jahre an einer weiterführenden Schule. Gymnasium, Realschule, Oberschule oder Fachoberschule.",
    bullets: ["G8 nach der 9. und 10. Klasse.", "G9 nach der 10. und 11. Klasse.", "Ober- und Realschule nach der 10. Klasse."],
    keywords: ["alter", "15", "17", "klasse", "g8", "g9"],
    program: "usa-classic",
    audience: "schueler",
    topic: "schule",
  }),
  item({
    id: "dauer",
    question: "Wie lange kann der Aufenthalt dauern?",
    answer: "4–8 Wochen, Term, Semester oder Schuljahr. Mit der Schule auch 1, 3, 5 oder 10 Monate.",
    bullets: ["Die Länge hängt von Ziel und Freistellung ab.", "Kürzere Aufenthalte lassen sich eher anerkennen.", "Andere Monatspaare stehen so nicht auf der Seite."],
    keywords: ["dauer", "monate", "semester", "term", "schuljahr"],
    program: "usa-classic",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "faecher",
    question: "Kann ich die Fächer selbst wählen?",
    answer: "Ja. Den Stundenplan stellst du selbst zusammen, auch mit berufsorientierten und deutschen Fächern.",
    bullets: ["Die Seite nennt viele Beispiele, vom Handwerk bis zur Informatik.", "Das konkrete Angebot der Schule steht vorher nicht fest.", "Welche Kurse passen, klärt der Termin."],
    keywords: ["fächer", "stundenplan", "kurse", "beruf"],
    program: "usa-classic",
    audience: "schueler",
    topic: "schule",
  }),
  item({
    id: "englisch",
    question: "Wie gut muss das Englisch sein?",
    answer: "Für die USA mindestens drei Jahre Englisch. Offenheit zählt mit.",
    bullets: ["Ein Einserschnitt ist nicht verlangt.", "Solide Gesundheit ist genannt.", "Die eigene Einschätzung gehört ins Gespräch."],
    keywords: ["englisch", "sprache", "noten", "gesundheit"],
    program: "usa-classic",
    audience: "schueler",
    topic: "schule",
  }),
  item({
    id: "ohne-geld",
    question: "Bekommen Gastfamilien Geld?",
    answer: "Gastfamilien nehmen ohne Bezahlung auf. Schulgebühren verlangt dieses Modell nicht.",
    bullets: ["Warum eine einzelne Familie das tut, steht nicht auf der Seite.", "Die Prüfung läuft über die Partnerorganisation.", "Die Motivation klären wir im Termin."],
    keywords: ["gastfamilie", "bezahlung", "ehrenamt", "schule"],
    program: "usa-classic",
    audience: "eltern",
    topic: "gastfamilie",
  }),
  item({
    id: "pruefung",
    question: "Wie werden Gastfamilien geprüft?",
    answer: "Familien kommen über Schule, Verein oder Gemeinde und werden geprüft.",
    bullets: ["Bonität, Toleranz, Führungszeugnis, Gespräch, Wohnung.", "Im ersten Jahr Überprüfungen, danach Feedback.", "Eine bestimmte Familienform wird nicht zugesagt."],
    keywords: ["prüfung", "führungszeugnis", "gastfamilie"],
    program: "usa-classic",
    audience: "eltern",
    topic: "gastfamilie",
  }),
  item({
    id: "formen",
    question: "Welche Familienformen sind beschrieben?",
    answer: "Familien mit Kindern, Alleinerziehende, ältere Paare und gleichgeschlechtliche Paare mit Kindern.",
    bullets: ["Männer erhalten keine Austauschschülerinnen.", "Bei gleichgeschlechtlichen Paaren wird vorher gefragt.", "Ein Wunsch ist kein Anspruch."],
    keywords: ["familie", "alleinerziehend", "gastfamilie"],
    program: "usa-classic",
    audience: "eltern",
    topic: "gastfamilie",
  }),
  item({
    id: "mentor",
    question: "Wer ist vor Ort ansprechbar?",
    answer: "Am Flughafen empfangen Gastfamilie und Mentorin. Die Mentorin bleibt die erste Ansprechpartnerin.",
    bullets: ["Monatliche Sprechtage oder Treffen.", "Hotline der Partnerorganisation und der Betreuung in Deutschland.", "Auch bei Heimweh ist sie der Weg."],
    keywords: ["mentor", "flughafen", "ansprechpartner", "heimweh"],
    program: "usa-classic",
    audience: "eltern",
    topic: "sicherheit-eltern",
  }),
  item({
    id: "kindergeld",
    question: "Läuft das Kindergeld weiter?",
    answer: "Ja, der Anspruch bleibt während des Austauschs bestehen, auch direkt nach der Oberschule oder Realschule.",
    bullets: ["Viele Familien nutzen es als Taschengeld.", "Ob das reicht, rechnet der Termin.", "Beträge nennen wir hier nicht."],
    keywords: ["kindergeld", "taschengeld", "finanzierung"],
    program: "usa-classic",
    audience: "eltern",
    topic: "kosten-foerderung",
  }),
  item({
    id: "foerderung",
    question: "Gibt es Förderung für das Schuljahr?",
    answer: "Schüler-AuslandsBAföG ist ein Zuschuss ohne Rückzahlung. Die Höhe klärt der Termin.",
    bullets: ["Auch bei Wohngeld oder Bürgergeld-Aufstockung wird beraten.", "Der Antrag gehört mehrere Monate vor die Abreise.", "Keine zusätzliche Servicegebühr von bildungsdoc."],
    keywords: ["bafög", "förderung", "zuschuss", "finanzierung", "kosten"],
    program: "usa-classic",
    audience: "eltern",
    topic: "kosten-foerderung",
  }),
  item({
    id: "beratung-kosten",
    question: "Was kostet die Beratung?",
    answer: "Nichts. Termine sind kostenfrei. Den Aufenthalt bezahlst du beim Veranstalter, ohne zusätzliche Servicegebühr.",
    bullets: ["Die Höhe der Programm-Konditionen klärt der Termin.", "Bezahlt wird an den Veranstalter.", "Entschieden wird zu Hause, ohne Zeitdruck."],
    keywords: ["beratung", "kosten", "gebühr", "termin"],
    program: "allgemein",
    audience: "eltern",
    topic: "kosten-foerderung",
  }),
  item({
    id: "planung",
    question: "Wann sollte die Planung beginnen?",
    answer: "Empfohlen sind 12 bis 18 Monate vorher. Später gibt es weniger Auswahl.",
    bullets: ["Die Beratung ist nur mit Termin.", "Für Eltern ist oft zuerst die Finanzierung interessant.", "Die Schule vorher einbeziehen."],
    keywords: ["planung", "wann", "monate", "start"],
    program: "usa-classic",
    audience: "alle",
    topic: "bewerbung-visum",
  }),
  item({
    id: "vertrag",
    question: "Bekomme ich sicher eine Gastfamilie?",
    answer: "Mit gültigem Vertrag der Organisation gibt es eine Gastfamilie. Der Zeitpunkt steht nicht fest.",
    bullets: ["Vorher beraten, nicht sofort unterschreiben.", "Die Familie bespricht die Entscheidung in Ruhe.", "Details zum Vertrag klärt der Termin."],
    keywords: ["vertrag", "gastfamilie", "zusage", "bewerbung"],
    program: "usa-classic",
    audience: "eltern",
    topic: "bewerbung-visum",
  }),
  item({
    id: "anbieter",
    question: "Wer wählt den Veranstalter?",
    answer: "Die Beratung fragt, welcher Anbieter passt, und vermittelt an geprüfte Veranstalter mit Sitz in Deutschland.",
    bullets: ["Namen stehen auf dieser Seite nicht.", "Organisation und Durchführung liegen beim Veranstalter.", "Die Auswahl ist Teil des Termins."],
    keywords: ["anbieter", "partner", "veranstalter", "organisation"],
    program: "allgemein",
    audience: "alle",
    topic: "bewerbung-visum",
  }),
  item({
    id: "visum",
    question: "Wie läuft das Visum?",
    answer: "Ein Visum gehört zur Vorbereitung. Einen Ablauf dafür gibt die Seite nicht her.",
    bullets: ["Der Veranstalter führt die Formalitäten.", "Was du selbst einreichst, klärt der Termin.", "Kein Ablauf wird hier ergänzt."],
    keywords: ["visum", "botschaft", "papiere", "bewerbung"],
    program: "usa-classic",
    audience: "eltern",
    topic: "bewerbung-visum",
  }),
  item({
    id: "abbruch",
    question: "Was, wenn das Jahr abgebrochen werden soll?",
    answer: "Einen Abbruch-Ablauf gibt die Seite nicht her. Beschrieben ist nur der Familienweg.",
    bullets: ["Gespräch, Mentorin, Wechsel als letzte Option.", "Abbruch und Wechsel sind nicht dasselbe.", "Das Thema Abbruch gibt es im Formular."],
    keywords: ["abbruch", "abbrechen", "heimreise"],
    program: "usa-classic",
    audience: "eltern",
    topic: "ablauf",
  }),
  item({
    id: "freistellung",
    question: "Muss das Schuljahr zu Hause wiederholt werden?",
    answer: "Das hängt von Land, Schulform und Leistung ab. Freistellung nur ohne Versetzungsrisiko.",
    bullets: ["Kürzere Aufenthalte sind eher anerkennbar.", "Manchmal liegt ein Teil in den Sommerferien.", "Kläre das vor der Bewerbung mit der Schule."],
    keywords: ["wiederholen", "freistellung", "anerkennung", "schule"],
    program: "usa-classic",
    audience: "eltern",
    topic: "schule",
  }),
  item({
    id: "erwartung",
    question: "Was erwarten Schüler, was Eltern?",
    answer: "Schüler suchen Schule, Freunde und Sprache. Eltern suchen Betreuung und klare Finanzierung.",
    bullets: ["Beiden ist die Schule zu Hause wichtig.", "Die Finanzierung wird im Termin sortiert, ohne Beträge hier.", "Die Entscheidung fällt in der Familie."],
    keywords: ["eltern", "schüler", "erwartung"],
    program: "usa-classic",
    audience: "alle",
    topic: "sicherheit-eltern",
  }),
  item({
    id: "ort-beratung",
    question: "Wo findet die Beratung statt?",
    answer: "Im Büro in Dresden oder online. Kostenfrei und nur mit Termin.",
    bullets: ["Montag bis Freitag 10 bis 20 Uhr.", "Samstag 9:30 bis 16 Uhr.", "Ohne Rückruf nach zwei Werktagen selbst anrufen."],
    keywords: ["dresden", "online", "termin", "beratung"],
    program: "allgemein",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "schritte",
    question: "Wie läuft die Beratung ab?",
    answer: "Kontakt, Termin, Finanzierung, Entscheidung zu Hause, dann der Veranstalter.",
    bullets: ["Kein Programm von der Stange.", "Der Veranstalter organisiert den Aufenthalt.", "Vorher kann die Familie nein sagen."],
    keywords: ["ablauf", "schritte", "termin", "beratung"],
    program: "allgemein",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "sprachreise-wer",
    question: "Für wen ist eine Schülersprachreise?",
    answer: "Für Schülerinnen und Schüler von 11 bis 20 Jahren. Sie ist der kürzere Weg, bevor ein Schuljahr ansteht.",
    bullets: ["Vormittags vier Stunden Sprachunterricht.", "Englisch den restlichen Tag im Alltag.", "Unterkunft je nach Alter, auch in einer Gastfamilie."],
    keywords: ["sprachreise", "sprachreisen", "11", "20"],
    program: "schuelersprachreisen",
    audience: "schueler",
    topic: "schule",
  }),
  item({
    id: "sprachreise-sprechen",
    question: "Was verändert die Sprachreise am Sprechen?",
    answer: "Nach zwei bis drei Wochen fällt die Angst zu sprechen, weil gesprochen werden muss.",
    bullets: ["Der Fokus liegt auf echter Kommunikation.", "Freundschaften entstehen oft früh.", "Allein klarzukommen ist der Übungseffekt."],
    keywords: ["sprachreise", "sprechen", "angst"],
    program: "schuelersprachreisen",
    audience: "schueler",
    topic: "schule",
  }),
  item({
    id: "sprachreise-unterschied",
    question: "Sprachreise oder USA Classic?",
    answer: "Sprachreise: wenige Wochen Sprache. Classic: High School und Gastfamilie.",
    bullets: ["Sprachreise ab 11 Jahren.", "Classic ab 15 Jahren.", "Welches Format passt, klärt der Termin."],
    keywords: ["sprachreise", "unterschied", "classic"],
    program: "schuelersprachreisen",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "kurz-was",
    question: "Was gehört zu den Kurzprogrammen?",
    answer: "Adventure Tours, Colleges, Freiwilligenarbeit, Praktika, eine Sommer-High-School oder ein Sprachkurs.",
    bullets: ["Adventure Tours: 12 bis 35 Tage.", "Sommer-High-School: 4 bis 8 Wochen.", "Sprachkurse ab einer Woche."],
    keywords: ["kurz", "summer", "adventure", "schnupper"],
    program: "kurzprogramme",
    audience: "schueler",
    topic: "ablauf",
  }),
  item({
    id: "kurz-fenster",
    question: "Wie lang sind Kurzprogramme typischerweise?",
    answer: "1–4 Wochen für Kurse, 2–8 Wochen für Touren, Praktika oder Schule auf Zeit.",
    bullets: ["Ab etwa einem Monat auch mit Work & Travel kombinierbar.", "Oft in den Ferien oder zwischen Abi und Studium.", "Die passende Länge klärt der Termin."],
    keywords: ["dauer", "wochen", "kurz", "ferien"],
    program: "kurzprogramme",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "kurz-sicher",
    question: "Wer ist bei Kurzprogrammen erreichbar?",
    answer: "Geprüfte Partner haben Notfallkontakte rund um die Uhr.",
    bullets: ["Unterkunft: Gastfamilie oder Wohnheim.", "Zur Versicherung berät bildungsdoc gesondert.", "Einen Notfallablauf erfinden wir hier nicht."],
    keywords: ["notfall", "versicherung", "unterkunft", "kurz"],
    program: "kurzprogramme",
    audience: "eltern",
    topic: "sicherheit-eltern",
  }),
  item({
    id: "abi-dauer",
    question: "Wie lange dauert das Auslandsjahr nach dem Abi?",
    answer: "1, 3, 6 oder 12 Monate, oft mit flexiblem Start.",
    bullets: ["Das ist kein Schuljahr im Classic-Sinn.", "USA Classic bleibt der Weg während der Schulzeit.", "Nach der Rückkehr bleibt bildungsdoc ansprechbar."],
    keywords: ["auslandsjahr", "abi", "monate", "dauer"],
    program: "auslandsjahr",
    audience: "schueler",
    topic: "ablauf",
  }),
  item({
    id: "aupair",
    question: "Berät bildungsdoc zu Au Pair?",
    answer: "Nein. Als Au Pair ist der Alltag vorgegeben, mit Kinderbetreuung und wenig Selbstbestimmung.",
    bullets: ["Nach dem Abi sucht die Beratung Orientierung, keine neue Abhängigkeit.", "Stattdessen Work & Travel, Freiwilligenarbeit, Praktikum oder Sprache.", "Die Begründung steht so auf der Auslandsjahr-Seite."],
    keywords: ["au pair", "aupair", "kinder"],
    program: "auslandsjahr",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "abi-wege",
    question: "Welche Wege gibt es nach dem Abi?",
    answer: "Work & Travel, Freiwilligenarbeit, Praktikum oder Sprachreise, über geprüfte Veranstalter.",
    bullets: ["Konditionen sind die des Veranstalters.", "Keine zusätzliche Servicegebühr.", "Die Mischung entsteht im Gespräch."],
    keywords: ["abi", "wege", "praktikum", "auslandsjahr"],
    program: "auslandsjahr",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "wat-alter",
    question: "Ab welchem Alter geht Work & Travel?",
    answer: "Meist 18 bis 30. Kanada und Australien unter Bedingungen bis 35.",
    bullets: ["Gedacht für nach der Schulzeit.", "Das Visum ist ein Working-Holiday-Visum.", "Ob die Bedingung bei euch greift, klärt der Termin."],
    keywords: ["work", "travel", "alter", "visum", "18", "30", "35"],
    program: "work-and-travel",
    audience: "schueler",
    topic: "bewerbung-visum",
  }),
  item({
    id: "wat-plan",
    question: "Ist Work & Travel ein festes Programm?",
    answer: "Nein. Es ist ein Plan aus dem Beratungsgespräch, kein starres Standardprogramm.",
    bullets: ["Bezahlte Arbeit und Sprachpraxis vor Ort.", "Zwei zertifizierte Partner in Bewerbung, Organisation und Gastland.", "Beratung in Dresden oder online, ohne Entscheidungsdruck."],
    keywords: ["work", "travel", "arbeiten", "reisen"],
    program: "work-and-travel",
    audience: "alle",
    topic: "reisen",
  }),
  item({
    id: "wat-orientierung",
    question: "Wozu Work & Travel nach dem Abi?",
    answer: "Das Jahr ist keine Pause, sondern eine Entscheidung vor Studium oder Ausbildung.",
    bullets: ["Englisch als Umgangssprache.", "Verschiedene Arbeitsbereiche kennenlernen.", "Der konkrete Plan entsteht im Termin."],
    keywords: ["orientierung", "abi", "studium", "work"],
    program: "work-and-travel",
    audience: "schueler",
    topic: "ablauf",
  }),
  item({
    id: "frei-was",
    question: "Was ist Freiwilligenarbeit hier?",
    answer: "Soziale, ökologische oder Bildungsprojekte, ab etwa zwei Wochen.",
    bullets: ["Beispiele: Dorfschule, Wildtiere, Meeresschutz.", "Keine vorgefertigten Katalogprojekte.", "Für Schüler und nach dem Abi."],
    keywords: ["freiwilligenarbeit", "volunteer", "projekt"],
    program: "freiwilligenarbeit",
    audience: "schueler",
    topic: "ablauf",
  }),
  item({
    id: "frei-eltern",
    question: "Was wird Eltern zur Freiwilligenarbeit gesagt?",
    answer: "Notfallmanagement, Versicherung, Unterkünfte und Ansprechpartner vor Ort werden im Detail besprochen.",
    bullets: ["Der Inhalt dieses Gesprächs steht nicht als Ablauf auf der Seite.", "Die Beratung begleitet von der ersten Orientierung an.", "Sichere Zeiten gehören in den Termin."],
    keywords: ["eltern", "versicherung", "notfall", "freiwilligenarbeit"],
    program: "freiwilligenarbeit",
    audience: "eltern",
    topic: "sicherheit-eltern",
  }),
  item({
    id: "praktikum",
    question: "Wo sind Auslandspraktika möglich?",
    answer: "Unter anderem in Europa, den USA, Kanada und Ozeanien, auch mit Sprachkurs oder Work & Travel.",
    bullets: ["Genannte Felder: Medien, Hotel, Vertrieb, Umwelt und NGO.", "Kein Standardpraktikum, sondern ein persönlicher Weg.", "Die Stelle selbst sagt der Termin nicht voraus."],
    keywords: ["praktikum", "usa", "kanada", "job"],
    program: "auslandsjahr",
    audience: "schueler",
    topic: "ablauf",
  }),
  item({
    id: "nach-schule",
    question: "Ist USA Classic auch nach dem Abi gedacht?",
    answer: "Nein. USA Classic ist der Weg während der Schulzeit. Nach dem Abi führt die Beratung ins Auslandsjahr.",
    bullets: ["Classic: 15 bis 17 Jahre.", "Auslandsjahr: 1, 3, 6 oder 12 Monate.", "Die Grenze ziehen wir im Termin an eurer Situation."],
    keywords: ["abi", "classic", "auslandsjahr", "empfohlen"],
    program: "usa-classic",
    audience: "alle",
    topic: "ablauf",
  }),
  item({
    id: "laender",
    question: "Ist die USA das einzige Land?",
    answer: "Nein. Auch Kanada, Irland, Mexiko, Neuseeland und Costa Rica sind gefragt.",
    bullets: ["Jedes Land trainiert anderes.", "Die Persönlichkeit entscheidet mit.", "Die Länderwahl gehört in den Termin."],
    keywords: ["land", "kanada", "usa", "neuseeland"],
    program: "allgemein",
    audience: "alle",
    topic: "regionswahl",
  }),
];
