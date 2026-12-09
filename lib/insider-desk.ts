export type InsiderQuestion = {
  id: string;
  question: string;
  answer: string;
  bullets: [string, string];
  keywords: string[];
};

export type MagazineCard = {
  id: string;
  day: string;
  title: string;
  body: string;
  impulse: string;
  keywords: string[];
};

export const insiderQuestions: InsiderQuestion[] = [
  {
    id: "gastfamilie",
    question: "Gastfamilie wechseln: Was ist beschrieben?",
    answer:
      "Zuerst das Gespräch, die Mentorin vermittelt. Ein Wechsel ist die letzte Option. Am Anfang liegt es nicht immer an der Familie.",
    bullets: [
      "Die Mentorin ist die erste Ansprechpartnerin vor Ort.",
      "Den Einzelfall klärt der Termin, ohne einen zusätzlichen Wechselablauf.",
    ],
    keywords: ["gastfamilie", "wechseln", "wechsel", "mentorin", "familie"],
  },
  {
    id: "reisen",
    question: "Reisen: Was ist während USA Classic belegt?",
    answer: "Einen Reiseplan veröffentlicht die Schüleraustausch-Seite nicht. Der Rahmen bleibt High School und Gastfamilie.",
    bullets: ["Ob und wann Reisen möglich sind, steht nicht als Ablauf.", "Das klärt der Termin."],
    keywords: ["reisen", "reise", "urlaub", "wochenende", "classic"],
  },
  {
    id: "anerkennung",
    question: "Schulanerkennung: Was hängt wovon ab?",
    answer:
      "Anerkennung und Freistellung hängen von Bundesland, Schulform und Leistung ab. Eine Freistellung gibt es nur ohne Versetzungsgefährdung. Kürzere Aufenthalte lassen sich eher anerkennen.",
    bullets: [
      "Vor der Bewerbung mit Schulleitung oder Oberstufenberatung sprechen.",
      "Eine Notenumrechnung ist nicht veröffentlicht.",
    ],
    keywords: ["anerkennung", "schule", "schulanerkennung", "freistellung", "noten"],
  },
  {
    id: "regionswahl",
    question: "Regionswahl: Was gilt gegenüber Classic?",
    answer:
      "Eine Wunschregion ist nicht garantiert. Fehlt dort eine Familie, wird im Land platziert. Die passende Familie gilt als wichtiger als der Ort.",
    bullets: [
      "Select heißt Wunschschule und damit die Region.",
      "Classic lässt den Ort offen. Den Unterschied klärt der Termin.",
    ],
    keywords: ["regionswahl", "region", "select", "classic", "ort"],
  },
  {
    id: "sprachangst",
    question: "Sprachangst: Was sagt die Sprachreise-Seite?",
    answer:
      "Nach zwei bis drei Wochen fällt die Angst zu sprechen, weil gesprochen werden muss. Vormittags sind vier Stunden Unterricht, Englisch läuft den restlichen Tag.",
    bullets: [
      "Belegt ist das für Schülersprachreisen, nicht als Ablauf von USA Classic.",
      "Wie es im eigenen Fall aussieht, klärt der Termin.",
    ],
    keywords: ["sprachangst", "angst", "sprechen", "sprache", "sprachreise"],
  },
  {
    id: "abbruch",
    question: "Abbruch: Welcher Weg ist veröffentlicht?",
    answer:
      "Einen Abbruch-Ablauf gibt die Seite nicht her. Veröffentlicht ist der Weg in der Gastfamilie: Gespräch, Mentorin, ein Wechsel erst zuletzt.",
    bullets: ["Abbruch und Familienwechsel sind nicht dasselbe.", "Das weitere Vorgehen gehört in den Termin."],
    keywords: ["abbruch", "abbrechen", "heimreise", "wechsel"],
  },
  {
    id: "work-and-travel",
    question: "Work & Travel: Ist das ein festes Programm?",
    answer:
      "Work & Travel ist ein Plan aus dem Gespräch, kein starres Programm. Meist gilt 18 bis 30 Jahre, Kanada und Australien unter Bedingungen bis 35.",
    bullets: [
      "Dazu gehören bezahlte Arbeit und Sprachpraxis vor Ort.",
      "Ob die Altersbedingung greift, klärt der Termin.",
    ],
    keywords: ["work", "travel", "work & travel", "arbeiten", "visum", "18", "30"],
  },
  {
    id: "bewerbung",
    question: "Bewerbung: Wann und mit wem?",
    answer:
      "Empfohlen sind 12 bis 18 Monate Vorlauf. Die Beratung sucht den passenden Veranstalter, entschieden wird zu Hause. Mit gültigem Vertrag gibt es eine Gastfamilie, der Zeitpunkt steht nicht fest.",
    bullets: [
      "Ein Visum gehört zur Vorbereitung. Einen Schrittplan veröffentlicht die Seite nicht.",
      "Namen der Veranstalter stehen hier nicht.",
    ],
    keywords: ["bewerbung", "visum", "vertrag", "termin", "veranstalter"],
  },
];

export const magazineCards: MagazineCard[] = [
  {
    id: "montag",
    day: "Montag",
    title: "Work & Travel",
    body: "Work & Travel ist kein starres Paket, sondern ein Plan aus dem Gespräch. Gedacht ist es für nach der Schulzeit, meist zwischen 18 und 30 Jahren. Kanada und Australien gehen unter Bedingungen bis 35. Vor Ort verbinden sich bezahlte Arbeit und Sprachpraxis.",
    impulse: "Im Termin Visum, Dauer und Arbeitsfelder sortieren, ohne ein Standardprogramm zu unterstellen.",
    keywords: ["work", "travel", "work & travel", "montag", "kanada", "australien"],
  },
  {
    id: "dienstag",
    day: "Dienstag",
    title: "High School & USA Classic",
    body: "USA Classic ist der empfohlene Weg, solange die Schule läuft: High School in den USA, Gastfamilie ohne Bezahlung. Das Alter liegt bei 15 bis 17 Jahren. Die Dauer reicht von 4 bis 8 Wochen über Term und Semester bis zum Schuljahr. Die Familie gilt als wichtiger als der Ort.",
    impulse: "Vor der Bewerbung mit der Schule über Freistellung und Anerkennung sprechen.",
    keywords: ["high school", "usa", "classic", "gastfamilie", "dienstag", "schule"],
  },
  {
    id: "mittwoch",
    day: "Mittwoch",
    title: "Sprachreisen",
    body: "Schülersprachreisen richten sich an 11 bis 20 Jahre und dauern wenige Wochen. Vormittags sind vier Stunden Unterricht vorgesehen, Englisch läuft den restlichen Tag. Die Unterkunft richtet sich nach dem Alter, oft in einer Gastfamilie. Nach zwei bis drei Wochen fällt die Angst zu sprechen, weil gesprochen werden muss.",
    impulse: "Die Reise als kürzeren Einstieg prüfen. Eine Länderliste nennt die Seite nicht, das Zielland klärt der Termin.",
    keywords: ["sprachreise", "sprachreisen", "sprachangst", "mittwoch", "unterricht"],
  },
  {
    id: "donnerstag",
    day: "Donnerstag",
    title: "Kurzprogramme & Freiwilligenarbeit",
    body: "Kurzprogramme sind der Einstieg zum Schnuppern: Tour, College, Praktikum, Sommer-High-School oder Sprachkurs, oft in den Ferien. Freiwilligenarbeit meint soziale, ökologische oder Bildungsprojekte ab etwa zwei Wochen. Die Passung folgt den Stärken, nicht nur dem Reiseziel. Beispiele sind Dorfschule, Wildtiere und Meeresschutz.",
    impulse: "Format und Dauer im Termin wählen. Ein festes Länderpaket steht nicht auf der Seite.",
    keywords: ["kurzprogramme", "freiwilligenarbeit", "donnerstag", "praktikum", "tour"],
  },
  {
    id: "freitag",
    day: "Freitag",
    title: "Arbeitswelt",
    body: "Gute Noten bleiben wichtig, allein reichen sie oft nicht. Unternehmen suchen Menschen, die kommunizieren, Verantwortung übernehmen und mit unterschiedlichen Herkünften arbeiten. Diese Fähigkeiten entstehen im Alltag im Ausland, nicht als Kursmodul. Der Aufenthalt ist auf der Seite Training, kein Urlaub vom Leben.",
    impulse: "Im Gespräch klären, welche Fähigkeit der Aufenthalt für den eigenen Weg trainieren soll.",
    keywords: ["arbeitswelt", "freitag", "zukunft", "beruf", "kompetenz"],
  },
  {
    id: "ratgeber",
    day: "Ratgeber",
    title: "Auslandsjahr",
    body: "Nach dem Abi dauert das Auslandsjahr 1, 3, 6 oder 12 Monate, oft mit flexiblem Start. Wege sind Work & Travel, Freiwilligenarbeit, Praktikum oder Sprache. Au Pair berät bildungsdoc nicht, weil der Alltag dort vorgegeben ist. Auch nach der Rückkehr bleibt die Beratung ansprechbar.",
    impulse: "Den Weg nach der Schulzeit vom High-School-Jahr trennen und die Mischung im Termin finden.",
    keywords: ["auslandsjahr", "ratgeber", "abi", "au pair", "orientierung"],
  },
];

export const formMessages: Record<string, string> = {
  gastfamilie: "Beratung zur Gastfamilie.",
  reisen: "Beratung zum Reisen während des Aufenthalts.",
  anerkennung: "Beratung zur Schulanerkennung.",
  regionswahl: "Beratung zur Regionswahl.",
  sprachangst: "Beratung zur Sprachangst.",
  abbruch: "Beratung zum Abbruch.",
  "work-and-travel": "Beratung zu Work & Travel.",
  bewerbung: "Beratung zur Bewerbung.",
  "usa-classic": "Beratung zu USA Classic.",
  auslandsjahr: "Beratung zum Auslandsjahr.",
  schuelersprachreisen: "Beratung zu Schülersprachreisen.",
  kurzprogramme: "Beratung zu Kurzprogrammen.",
  freiwilligenarbeit: "Beratung zur Freiwilligenarbeit.",
};
