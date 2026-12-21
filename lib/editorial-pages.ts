export type EditorialLink = { label: string; href: string };

export type EditorialPage = {
  href: string;
  title: string;
  description: string;
  kicker: string;
  lead: string;
  paragraphs: string[];
  points: string[];
  related: EditorialLink[];
  parent?: EditorialLink;
  menu?: "beratung" | "podcast" | "veranstaltungen" | "katalog";
  programGroup?: "danach" | "orientierung";
  listenHref?: string;
};

const beratung = { label: "Beratung", href: "/beratung" };
const podcast = { label: "Podcast", href: "/podcast" };
const events = { label: "Veranstaltungen", href: "/veranstaltungen" };
const katalog = { label: "Katalog", href: "/katalog" };
const programmes = { label: "Programme", href: "/programme" };

export const editorialPages: EditorialPage[] = [
  {
    href: "/au-pair",
    title: "Au Pair im Ausland",
    description: "Warum bildungsdoc Au Pair nicht vermittelt und welche Wege besser zur Persönlichkeit passen.",
    kicker: "Nach der Schulzeit",
    lead: "Au Pair klingt nach Freiheit. Der Alltag ist ein fester Platz in einer Gastfamilie, mit Kinderbetreuung, Haushalt und wenig eigener Zeit.",
    paragraphs: [
      "bildungsdoc berät bewusst nicht zu Au Pair. Wir schicken junge Menschen nicht in ein Programm, dessen Rahmen schon feststeht, bevor klar ist, ob es zu ihnen passt.",
      "Wer Kinder betreut, muss verlässlich funktionieren. Viele merken erst vor Ort, dass Selbstbestimmung, Reisen und freie Tage kleiner ausfallen als gedacht.",
      "Wenn Ausland, Sprache und Selbstständigkeit das Ziel sind, schauen wir im Termin auf Freiwilligenarbeit, ein Auslandsjahr, Work & Travel oder ein Praktikum.",
    ],
    points: ["Tägliche Kinderbetreuung", "Feste Abläufe in der Familie", "Wenig Raum für eigene Pläne", "Beratung zeigt passendere Wege"],
    related: [
      { label: "Freiwilligenarbeit", href: "/programme/freiwilligenarbeit" },
      { label: "Work & Travel", href: "/programme/work-and-travel" },
      { label: "Beratung Auslandsjahr", href: "/beratung-auslandsjahr" },
    ],
    parent: programmes,
    programGroup: "danach",
  },
  {
    href: "/abenteuerreisen",
    title: "Abenteuerreisen",
    description: "Adventure Tours mit geprüften Partnern: Gruppe, Orientierung und Abstand vom Alltag.",
    kicker: "Nach der Schulzeit",
    lead: "Eine Adventure Tour ist kein Urlaubspaket. Sie ist eine Zeit in der Gruppe, abseits der gewohnten Wege, mit Sicherheit durch geprüfte Partner.",
    paragraphs: [
      "Die Touren verbinden Bewegung, neue Kulturen und Entscheidungen, die im Alltag selten vorkommen. Das stärkt Anpassungsfähigkeit, Selbstständigkeit und Orientierung.",
      "Sie eignen sich nach der Schule, nach dem Abitur oder wenn der nächste Schritt noch nicht feststeht. Die Dauer bleibt im Gespräch, nicht als fertiges Produkt auf der Seite.",
    ],
    points: ["Gruppe statt Alleinreise", "Geprüfte Partner", "Abstand für die nächste Entscheidung", "Persönliche Beratung vor der Buchung"],
    related: [
      { label: "Kurzprogramme", href: "/kurzprogramme-im-ausland" },
      { label: "Nach dem Abi", href: "/nach-dem-abi" },
    ],
    parent: programmes,
    programGroup: "danach",
  },
  {
    href: "/wwoofing",
    title: "WWOOFing",
    description: "Mitarbeit auf Biohöfen weltweit: Unterkunft und Verpflegung gegen Arbeit, kein klassischer Job.",
    kicker: "Nach der Schulzeit",
    lead: "WWOOF steht für World Wide Opportunities on Organic Farms. Du arbeitest auf einem Biohof oder in einem nachhaltigen Betrieb und bekommst Unterkunft und Verpflegung.",
    paragraphs: [
      "Das ist kein Urlaub und kein gewöhnlicher Job. Der Tag folgt der Arbeit des Hofs. Dafür entstehen Sprache, Kontakte und ein klareres Bild davon, wie du leben willst.",
      "bildungsdoc sortiert im Termin, ob ein Hofaufenthalt, Freiwilligenarbeit oder ein anderes Programm besser zur Person und zur Jahreszeit passt.",
    ],
    points: ["Biohöfe und nachhaltige Betriebe", "Unterkunft und Verpflegung", "Intensive Alltagserfahrung", "Gut als Orientierung, nicht als Lückenfüller"],
    related: [
      { label: "Freiwilligenarbeit", href: "/programme/freiwilligenarbeit" },
      { label: "Beratung Berufsorientierung", href: "/beratung-berufsorientierung" },
    ],
    parent: programmes,
    programGroup: "danach",
  },
  {
    href: "/kurzprogramme-im-ausland",
    title: "Kurzprogramme im Ausland",
    description: "Von zwei Wochen bis zu wenigen Monaten: Sprachkurs, Schnupper-High-School, Praktikum, Freiwilligenarbeit, College.",
    kicker: "Nach der Schulzeit",
    lead: "Kurzprogramme sind der Einstieg, wenn ein ganzes Jahr noch zu groß ist oder die Ferien der richtige Rahmen sind.",
    paragraphs: [
      "Dazu gehören Adventure Tours, Sprachkurse ab einer Woche, Schulaufenthalte in den Ferien, Freiwilligenarbeit ab zwei Wochen, kurze Praktika und Colleges über mehrere Monate.",
      "Ein kurzer Aufenthalt kann der Anfang eines längeren Weges sein. Im Gespräch klären wir, welches Format zu Alter, Schule und Ziel passt.",
    ],
    points: ["Sprachkurse", "Schnupper-High-School", "Kurze Praktika", "Freiwilligenarbeit ab zwei Wochen"],
    related: [
      { label: "Abenteuerreisen", href: "/abenteuerreisen" },
      { label: "Beratung Kurzprogramme", href: "/beratung-kurzprogramme-ausland" },
    ],
    parent: programmes,
    programGroup: "danach",
  },
  {
    href: "/arbeitswelt-von-morgen",
    title: "Arbeitswelt von morgen",
    description: "Warum Auslandsaufenthalte Zukunftskompetenzen stärken, die Schule allein kaum trainiert.",
    kicker: "Orientierung",
    lead: "Routinearbeit verschiebt sich. Gefragt sind Urteil, Empathie, Sprache und die Fähigkeit, in unbekannten Situationen handlungsfähig zu bleiben.",
    paragraphs: [
      "Ein Auslandsaufenthalt ist dafür ein reales Trainingsfeld: neue Regeln, eigene Entscheidungen, tägliche Kommunikation. Das lässt sich im Klassenzimmer nur begrenzt üben.",
      "bildungsdoc verbindet diese Entwicklung mit der Programmplanung, von der Schulzeit bis nach dem Abschluss.",
    ],
    points: ["Selbstständigkeit", "Interkulturelle Kompetenz", "Problemlösung", "Sprache im Alltag"],
    related: [
      { label: "Nach dem Abi", href: "/nach-dem-abi" },
      { label: "Arbeitswelt", href: "/programme/arbeitswelt" },
    ],
    parent: programmes,
    programGroup: "orientierung",
  },
  {
    href: "/nach-dem-abi",
    title: "Was tun nach dem Abitur?",
    description: "Studium, Ausbildung oder Auslandsjahr: erst klären, was passt, dann starten.",
    kicker: "Orientierung",
    lead: "Direkt nach dem Abi ein Studium zu beginnen, nur weil es der nächste erwartete Schritt ist, endet oft in Frust oder Abbruch.",
    paragraphs: [
      "Wichtiger ist, Stärken und Interessen zu kennen. Ein geplantes Auslandsjahr, Freiwilligenarbeit oder Work & Travel ist dafür kein Leerlauf, sondern eine Entscheidung mit Inhalt.",
      "Im Termin sortieren wir den Weg, inklusive Förderung, ohne einen Standardplan überzustülpen.",
    ],
    points: ["Nicht aus Erwartung starten", "Persönlichkeit vor dem Lebenslauf", "Auslandsjahr als Klärung", "Kostenfreie Beratung mit Termin"],
    related: [
      { label: "Beratung Auslandsjahr", href: "/beratung-auslandsjahr" },
      { label: "Studium oder Ausbildung", href: "/programme/studium-oder-ausbildung" },
    ],
    parent: programmes,
    programGroup: "orientierung",
  },
  {
    href: "/auslandsversicherungen",
    title: "Auslandsversicherungen",
    description: "Welche Absicherung vor einem längeren Auslandsaufenthalt wirklich nötig ist.",
    kicker: "Vorbereitung",
    lead: "Eine Urlaubskrankenversicherung reicht für Schüleraustausch, Auslandsjahr, Praktikum oder Work & Travel nicht.",
    paragraphs: [
      "Arzt, Krankenhaus oder ein Rücktransport können teuer werden. Für viele Visa außerhalb der EU ist eine Auslandskrankenversicherung schon bei der Beantragung nötig.",
      "Dazu gehört meist eine Haftpflicht, oft kombiniert mit Unfallschutz. Im Termin sagen wir, welche Nachweise zum Programm und zum Land passen. Konditionen stehen nicht auf dieser Seite.",
    ],
    points: ["Keine Urlaubspolice für lange Aufenthalte", "Krankenversicherung oft visumspflichtig", "Haftpflicht im Ausland klären", "Auswahl im Beratungstermin"],
    related: [
      { label: "Auslandsberatung", href: "/auslandsberatung" },
      { label: "Alle Programme", href: "/programme" },
    ],
    parent: programmes,
  },
  {
    href: "/beratung-abbruch-schule-ausbildung-studium",
    title: "Beratung bei Abbruch",
    description: "Wenn Schule, Ausbildung oder Studium nicht mehr trägt: neu sortieren, bevor der nächste Start falsch wird.",
    kicker: "Beratung",
    lead: "Ein geplanter Abbruch ist keine Niederlage. Er ist sinnvoll, wenn Motivation dauerhaft fehlt und kleine Korrekturen nicht mehr helfen.",
    paragraphs: [
      "Wir schauen nüchtern auf die Lage und verhindern einen vorschnellen zweiten Fehlstart. Danach kann ein Neustart oder eine Orientierungszeit im Ausland stehen.",
    ],
    points: ["Schule, Ausbildung, Studium", "Keine Standardlösung", "Plan vor dem nächsten Beginn"],
    related: [{ label: "Berufsorientierung", href: "/beratung-berufsorientierung" }],
    parent: beratung,
    menu: "beratung",
  },
  {
    href: "/auslandsberatung",
    title: "Beratung zu Auslandsaufenthalten",
    description: "Von der ersten Idee bis zur Rückkehr: Programm, Finanzierung, Visa und Betreuung.",
    kicker: "Beratung",
    lead: "Die Auslandsberatung bringt eine Reihenfolge in die Planung, für Schüler und Eltern.",
    paragraphs: [
      "Wir arbeiten mit langjährigen Partnern in Deutschland. Vor Ort kümmern sich diese Partner um Logistik, Gastfamilien und Betreuung. Die Beratung selbst bleibt in Dresden oder online.",
      "Versicherung, Unterlagen und Förderung gehören in dasselbe Gespräch, nicht in ein zweites Formular auf der Website.",
    ],
    points: ["Persönlicher Ansprechpartner", "Partner mit Sitz in Deutschland", "Finanzierung wird sortiert", "Begleitung über die Abreise hinaus"],
    related: [
      { label: "Auslandsversicherungen", href: "/auslandsversicherungen" },
      { label: "Programme", href: "/programme" },
    ],
    parent: beratung,
    menu: "beratung",
  },
  {
    href: "/beratung-auslandsjahr",
    title: "Beratung Auslandsjahr",
    description: "Orientierung für junge Erwachsene ab 18: Land, Dauer und Programm ohne Verkaufsdruck.",
    kicker: "Beratung",
    lead: "Nach Abitur, Ausbildung oder Studium ist die Frage selten das Ob, sondern welches Format wirklich passt.",
    paragraphs: [
      "Im Gespräch gehen wir Visa, Versicherung und Vorbereitung durch, ohne ein Angebot von der Stange. Die Dauer bestimmst du: Wochen, Monate oder ein Jahr.",
    ],
    points: ["Ab 18 Jahren", "Work & Travel, Praktikum, Freiwilligenarbeit", "Klare Vorbereitung", "Büro Dresden oder online"],
    related: [
      { label: "Nach dem Abi", href: "/nach-dem-abi" },
      { label: "Podcast Auslandsjahr", href: "/podcast-auslandsjahr-nach-der-schule" },
    ],
    parent: beratung,
    menu: "beratung",
  },
  {
    href: "/beratung-kurzprogramme-ausland",
    title: "Beratung Kurzprogramme",
    description: "Welches kurze Format ins Ausland passt, wenn ein ganzes Jahr noch nicht dran ist.",
    kicker: "Beratung",
    lead: "Kurzprogramme brauchen dieselbe Ehrlichkeit wie ein Schuljahr: Alter, Aufsicht, Ziel und Zeitfenster müssen zusammenpassen.",
    paragraphs: [
      "Wir vergleichen Sprachreise, Ferienschule, kurzes Praktikum und Freiwilligenarbeit und sagen auch, wenn ein längeres Programm sinnvoller wäre.",
    ],
    points: ["Ferien und Gap", "Aufsicht und Unterkunft", "Anschluss an längere Aufenthalte"],
    related: [{ label: "Kurzprogramme im Ausland", href: "/kurzprogramme-im-ausland" }],
    parent: beratung,
    menu: "beratung",
  },
  {
    href: "/beratung-schueleraustausch",
    title: "Beratung Schüleraustausch",
    description: "High School und Schüleraustausch: Klasse, Land, Gastfamilie und der Weg zurück in die Schule.",
    kicker: "Beratung",
    lead: "Ein High-School-Jahr ist kein Pausieren. Der Stundenplan, die Familie vor Ort und die Rückkehr in die eigene Schule gehören von Anfang an dazu.",
    paragraphs: [
      "Eltern und Schüler sitzen im selben Termin. Wir klären, in welcher Klassenstufe der Aufenthalt trägt und wie die Betreuung über die Partner läuft.",
    ],
    points: ["Klassen 9 bis 12", "Gastfamilie und Schule", "Rückkehr mitdenken", "USA Classic als eigener Weg"],
    related: [
      { label: "Schüleraustausch", href: "/programme/schueleraustausch" },
      { label: "USA Classic", href: "/programme/usa-classic" },
      { label: "Podcast High School", href: "/podcast-high-school-year" },
    ],
    parent: beratung,
    menu: "beratung",
  },
  {
    href: "/beratung-sprachreisen",
    title: "Beratung Sprachreisen",
    description: "Schülersprachreisen und Sprachreisen für Erwachsene: Dauer, Unterkunft und Aufsicht.",
    kicker: "Beratung",
    lead: "Zwei bis drei Wochen reichen oft, um die Scheu vor dem Sprechen zu verlieren, wenn der Tag Sprache verlangt und nicht nur Unterricht.",
    paragraphs: [
      "Für Jüngere stehen Aufsicht, Gastfamilie oder Residenz und das Freizeitprogramm im Mittelpunkt. Erwachsene planen wir über die Sprachreisen ab 18.",
    ],
    points: ["Schüler und Erwachsene", "Gastfamilie oder Residenz", "Alltag statt nur Kursraum"],
    related: [
      { label: "Schülersprachreisen", href: "/programme/schuelersprachreisen" },
      { label: "Podcast Sprachreisen", href: "/podcast-sprachreisen" },
    ],
    parent: beratung,
    menu: "beratung",
  },
  {
    href: "/beratung-berufsorientierung",
    title: "Beratung Berufsorientierung",
    description: "Wenn Ausbildung, Studium oder der Beruf noch nicht feststehen.",
    kicker: "Beratung",
    lead: "Berufsorientierung bei bildungsdoc heißt nicht, einen Beruf zu verordnen. Sie heißt, Erfahrungen zu planen, an denen Interessen sichtbar werden.",
    paragraphs: [
      "Auslandspraktikum, College, Freiwilligenarbeit oder ein Auslandsjahr können diese Erfahrungen sein. Der Termin entscheidet, welcher Rahmen seriös ist.",
    ],
    points: ["Interessen vor dem Lebenslauf", "Praktikum und College", "Auch nach einem Abbruch"],
    related: [
      { label: "Arbeitswelt von morgen", href: "/arbeitswelt-von-morgen" },
      { label: "Abbruch", href: "/beratung-abbruch-schule-ausbildung-studium" },
    ],
    parent: beratung,
    menu: "beratung",
  },
  {
    href: "/podcast",
    title: "Podcast",
    description: "Folgen zu Auslandsjahr, High School, Sprachreisen und Lebenswegen. Gespräche mit Rückkehrern und Beraterinnen.",
    kicker: "Hören",
    lead: "Im Podcast sprechen Rückkehrer aus Sachsen und Mitteldeutschland und die Fachberaterinnen über Vorbereitung, Gastfamilien, Heimweh und das, was nach der Rückkehr bleibt.",
    paragraphs: [
      "Die Folgen sind nach Themen sortiert. Werbung ersetzen sie nicht. Wer ein Programm plant, nimmt den Termin dazu.",
      "Unten stehen die vier Reihen: Auslandsjahr nach der Schule, High School Year, Sprachreisen und Lebenswege.",
    ],
    points: ["Auslandsjahr ab 18", "High School", "Sprachreisen", "Lebenswege"],
    related: [
      { label: "Auslandsjahr nach der Schule", href: "/podcast-auslandsjahr-nach-der-schule" },
      { label: "High School Year", href: "/podcast-high-school-year" },
      { label: "Lebenswege", href: "/podcast-lebenswege-mit-auslandsjahren" },
      { label: "Sprachreisen", href: "/podcast-sprachreisen" },
    ],
    listenHref: "https://bildungsdoc.podigee.io/",
  },
  {
    href: "/podcast-auslandsjahr-nach-der-schule",
    title: "Podcast: Auslandsjahr nach der Schule",
    description: "Folgen für junge Erwachsene ab 18 zu Auslandsjahr, Studienwahl und dem Schritt aus dem Alltag.",
    kicker: "Podcast",
    lead: "Fachberater geben Hinweise zur Planung. Ehemalige erzählen, was im Jahr tatsächlich passiert ist.",
    paragraphs: [
      "Die Reihe richtet sich an alle, die nach dem Abschluss nicht automatisch ins Studium oder in die Ausbildung gehen wollen.",
    ],
    points: ["Ab 18", "Planung und Erfahrungen", "Anschluss an die Beratung"],
    related: [{ label: "Beratung Auslandsjahr", href: "/beratung-auslandsjahr" }],
    parent: podcast,
    menu: "podcast",
    listenHref: "https://bildungsdoc.podigee.io/",
  },
  {
    href: "/podcast-lebenswege-mit-auslandsjahren",
    title: "Podcast: Lebenswege",
    description: "Gespräche darüber, wie Auslandsjahre einen Weg nach der Schule verändert haben.",
    kicker: "Podcast",
    lead: "Viele bleiben im betreuten Plan aus Schule und Elternhaus. Ein Auslandsjahr ist oft der erste Abschnitt, den man selbst trägt.",
    paragraphs: [
      "In dieser Reihe erzählen Menschen, deren Weg durch Aufenthalte im Ausland eine andere Richtung bekommen hat. Ohne Heldenstory, mit den schwierigen Stellen.",
    ],
    points: ["Lange Bögen statt einzelner Trips", "Ehrliche Rückblicke"],
    related: [{ label: "Nach dem Abi", href: "/nach-dem-abi" }],
    parent: podcast,
    menu: "podcast",
    listenHref: "https://bildungsdoc.podigee.io/",
  },
  {
    href: "/podcast-high-school-year",
    title: "Podcast: High School Year",
    description: "Fragen von Schülern und Eltern zum Schüleraustausch, beantwortet von Beraterinnen und Rückkehrern.",
    kicker: "Podcast",
    lead: "Ein High-School-Jahr ist ein Sprungbrett, kein Aussetzen. Der Stundenplan lässt sich mit Fächern füllen, die zur Orientierung beitragen.",
    paragraphs: [
      "Die Folgen greifen die Fragen auf, die im Beratungsgespräch am häufigsten kommen: Familie, Schule, Heimweh, Freunde.",
    ],
    points: ["Für Schüler und Eltern", "Rückkehrer berichten", "Passend zur High-School-Beratung"],
    related: [{ label: "Beratung Schüleraustausch", href: "/beratung-schueleraustausch" }],
    parent: podcast,
    menu: "podcast",
    listenHref: "https://bildungsdoc.podigee.io/",
  },
  {
    href: "/podcast-sprachreisen",
    title: "Podcast: Sprachreisen",
    description: "Was zwei oder drei Wochen Sprachreise fürs Sprechen ändern und was Eltern vorher wissen sollten.",
    kicker: "Podcast",
    lead: "Nach einer Schülersprachreise sprechen viele freier, weil der Tag die Sprache verlangt. Die Folgen erklären Ablauf, Unterkunft und die Grenzen eines kurzen Aufenthalts.",
    paragraphs: [
      "Beraterinnen nehmen die Fragen aus den Terminen auf. Rückkehrer erzählen den konkreten Verlauf.",
    ],
    points: ["Zwei bis drei Wochen", "Englisch, Spanisch, Französisch", "Für Familien vor der Buchung"],
    related: [{ label: "Beratung Sprachreisen", href: "/beratung-sprachreisen" }],
    parent: podcast,
    menu: "podcast",
    listenHref: "https://bildungsdoc.podigee.io/",
  },
  {
    href: "/veranstaltungen",
    title: "Veranstaltungen",
    description: "Infoabende in Dresden, Goodbye & Go und Messetermine.",
    kicker: "Vor Ort",
    lead: "Beratungstermine bleiben einzeln. Daneben gibt es Abende, an denen Programme, Fragen und Rückkehrer in der Runde stehen.",
    paragraphs: [
      "Die nächsten festen Termine: Dienstag, 8. Dezember 2026, 18:00–19:30 Uhr, für Klassen 9 und 10. Dienstag, 15. Dezember 2026, 18:00–19:30 Uhr, für Klassen 11 bis 13. Beide im Büro, ABAKUS BC, Blasewitzer Straße 41, Dresden.",
      "22. bis 24. Januar 2027: KarriereStart auf der Messe Dresden. Samstag, 30. Januar 2027: Zukunftsnavi am Beruflichen Schulzentrum Bautzen. Goodbye & Go ist die Verabschiedung der High-School-Teilnehmer.",
    ],
    points: ["Nur erscheinen, der Abend ist offen", "Einzeltermine weiterhin nach Vereinbarung"],
    related: [
      { label: "Infoabend Klassen 9/10", href: "/infoveranstaltung-schuelersprachreise-schueleraustausch" },
      { label: "Infoabend Klassen 11–13", href: "/infoveranstaltung-auslandsjahr" },
      { label: "Goodbye & Go", href: "/goodbye-and-go" },
    ],
  },
  {
    href: "/goodbye-and-go",
    title: "Goodbye & Go",
    description: "Verabschiedung der High-School-Teilnehmer am 5. Juni 2027 in Dresden.",
    kicker: "Veranstaltungen",
    lead: "Am Samstag, 5. Juni 2027, von 15:00 bis 17:30 Uhr, verabschieden wir die High-School-Teilnehmer im Festsaal im Landhaus in Dresden.",
    paragraphs: [
      "Rückkehrer aus den USA, Kanada, Irland oder Mexiko erzählen von Glücksmomenten, Kulturschocks, Heimweh und Freundschaften. Der Nachmittag ist für die, die gehen, und für die Familien, die sie begleiten.",
    ],
    points: ["5. Juni 2027", "15:00–17:30 Uhr", "Landhaus Dresden", "High School 2027/28"],
    related: [{ label: "Schüleraustausch", href: "/programme/schueleraustausch" }],
    parent: events,
    menu: "veranstaltungen",
  },
  {
    href: "/infoveranstaltung-schuelersprachreise-schueleraustausch",
    title: "Infoabend für Klassen 9 und 10",
    description: "Sprachreise und Schüleraustausch: Ablauf, Aufsicht und der sinnvolle Zeitpunkt.",
    kicker: "Veranstaltungen",
    lead: "Für Schüler und Eltern der Klassen 9 und 10. Sprachreise und High School, im Büro in Dresden.",
    paragraphs: [
      "Wir gehen durch Alter, Gastfamilie oder Residenz, Freizeit und Aufsicht, und durch die Frage, in welcher Klasse ein Schuljahr im Ausland trägt. Staatliche Zuschüsse sortieren wir im Anschluss im Einzeltermin. Beträge stehen hier nicht.",
    ],
    points: ["Klassen 9 und 10", "Sprachreise und Schüleraustausch", "Präsenz in Dresden"],
    related: [{ label: "Alle Termine", href: "/veranstaltungen" }],
    parent: events,
    menu: "veranstaltungen",
  },
  {
    href: "/infoveranstaltung-auslandsjahr",
    title: "Infoabend für Klassen 11 bis 13",
    description: "Auslandsjahr nach dem Abi: Work & Travel, Praktikum, Freiwilligenarbeit.",
    kicker: "Veranstaltungen",
    lead: "Für Schüler und Eltern der Klassen 11, 12 und 13. Thema ist das Jahr nach dem Abschluss.",
    paragraphs: [
      "Dauer, Programm und Finanzierung bleiben persönlich. Auf dem Abend wird der Rahmen klar, die Entscheidung fällt im Termin. Au Pair empfehlen wir dort nicht als Standardweg.",
    ],
    points: ["Klassen 11 bis 13", "Auslandsjahr ab 18", "Büro Dresden"],
    related: [
      { label: "Nach dem Abi", href: "/nach-dem-abi" },
      { label: "Alle Termine", href: "/veranstaltungen" },
    ],
    parent: events,
    menu: "veranstaltungen",
  },
  {
    href: "/katalog/inhaltsverzeichnis",
    title: "Inhaltsverzeichnis des Katalogs",
    description: "Wie der bildungsdoc-Katalog aufgebaut ist und wo welches Programm steht.",
    kicker: "Katalog",
    lead: "Der Katalog ist nach Lebensabschnitten sortiert, nicht nach Ländern.",
    paragraphs: [
      "Zuerst die Zeit während der Schule, dann die Wege nach dem Abschluss, dann Orientierung zu Studium, Ausbildung und Förderung. Das ePaper folgt derselben Reihenfolge.",
    ],
    points: ["Während der Schulzeit", "Nach der Schulzeit", "Orientierung", "ePaper und Print über die Katalogseite"],
    related: [
      { label: "Katalog bestellen", href: "/katalog" },
      { label: "Während der Schulzeit", href: "/katalog/waehrend-der-schulzeit" },
    ],
    parent: katalog,
    menu: "katalog",
  },
  {
    href: "/katalog/waehrend-der-schulzeit",
    title: "Katalog: Während der Schulzeit",
    description: "Schüleraustausch, Sprachreisen und kurze Programme im Katalogteil für die Schulzeit.",
    kicker: "Katalog",
    lead: "Dieser Teil richtet sich an Familien, deren Kinder noch zur Schule gehen.",
    paragraphs: [
      "Darin stehen High School und USA Classic, Schülersprachreisen und kürzere Aufenthalte in den Ferien. Details und die Frage, was zum Kind passt, bleiben dem Termin vorbehalten.",
    ],
    points: ["USA Classic", "Schüleraustausch", "Schülersprachreisen", "Kurzprogramme"],
    related: [
      { label: "Programme ansehen", href: "/programme" },
      { label: "Infoabend Klassen 9/10", href: "/infoveranstaltung-schuelersprachreise-schueleraustausch" },
    ],
    parent: katalog,
    menu: "katalog",
  },
  {
    href: "/katalog/nach-der-schulzeit",
    title: "Katalog: Nach der Schulzeit",
    description: "Auslandsjahr, Work & Travel, Freiwilligenarbeit, Praktikum und Sprachreisen ab 18 im Katalog.",
    kicker: "Katalog",
    lead: "Nach dem Abschluss wird der Katalog breiter: Dauer und Grad an Selbstständigkeit unterscheiden die Wege.",
    paragraphs: [
      "Au Pair führen wir auf, erklären aber, warum wir es nicht vermitteln. Abenteuerreisen und WWOOFing stehen als kurze, klare Formate daneben.",
    ],
    points: ["Auslandsjahr", "Work & Travel", "Freiwilligenarbeit", "Praktikum"],
    related: [
      { label: "Nach dem Abi", href: "/nach-dem-abi" },
      { label: "Beratung Auslandsjahr", href: "/beratung-auslandsjahr" },
    ],
    parent: katalog,
    menu: "katalog",
  },
  {
    href: "/katalog/orientierung",
    title: "Katalog: Orientierung",
    description: "Studium, Ausbildung, Arbeitswelt und Förderung im hinteren Katalogteil.",
    kicker: "Katalog",
    lead: "Der letzte Teil hilft, wenn das Programm nicht das Ziel ist, sondern die Entscheidung danach.",
    paragraphs: [
      "Studium oder Ausbildung, die Arbeitswelt von morgen und Auslandsförderung stehen hier beieinander. Zuschüsse werden im Termin auf die eigene Lage gelegt.",
    ],
    points: ["Studium oder Ausbildung", "Arbeitswelt", "Förderung"],
    related: [
      { label: "Berufsorientierung", href: "/beratung-berufsorientierung" },
      { label: "Förderung", href: "/programme/auslandsfoerderung" },
    ],
    parent: katalog,
    menu: "katalog",
  },
  {
    href: "/finde-deinen-weg",
    title: "Finde deinen Weg nach der Schule",
    description: "Orientierung zu Auslandsjahr, High School, Sprachreise und den Wegen danach.",
    kicker: "Orientierung",
    lead: "Nach der Schule gibt es nicht nur einen richtigen Weg. Die Beratung sortiert mit dir, welcher Aufenthalt zu Persönlichkeit, Zeitpunkt und Ziel passt.",
    paragraphs: [
      "Manche wollen zuerst Sprache und Alltag im Ausland. Andere brauchen ein High-School-Jahr, ein Auslandsjahr nach dem Abitur oder einen kürzeren Einstieg.",
      "Die Programme stehen auf der Programmseite. Was davon zu dir passt, klärt der Termin in Dresden oder online.",
    ],
    points: ["Programme vergleichen", "Zeitpunkt klären", "Termin in Dresden oder online"],
    related: [
      { label: "Programme", href: "/programme" },
      { label: "Beratung", href: "/beratung" },
      { label: "Kontakt", href: "/kontakt" },
    ],
    parent: programmes,
  },
  {
    href: "/arbeitsmarkt-der-zukunft",
    title: "Arbeitsmarkt von morgen",
    description: "Warum Persönlichkeit, Soft Skills und Auslandserfahrung für den Arbeitsmarkt von morgen zählen.",
    kicker: "Arbeitswelt",
    lead: "Wer morgen bestehen will, braucht mehr als einen guten Notenschnitt. Unternehmen suchen Menschen, die Probleme lösen, mit anderen arbeiten und sich etwas trauen.",
    paragraphs: [
      "Der Arbeitsmarkt verändert sich durch KI, Automatisierung und neue Berufsbilder. Fachwissen bleibt wichtig. Dazu kommen Kreativität, Empathie, Selbstständigkeit und die Fähigkeit, mit Unsicherheit umzugehen.",
      "Ein Auslandsjahr trainiert genau diese Fähigkeiten im Alltag: ohne gewohntes Umfeld, mit neuer Sprache und eigener Verantwortung. Was davon zu dir passt, klärt der Termin in Dresden oder online.",
    ],
    points: ["Soft Skills statt Auswendiglernen", "Ausland als Praxisfeld", "Termin in Dresden oder online"],
    related: [
      { label: "Arbeitswelt von morgen", href: "/arbeitswelt-von-morgen" },
      { label: "Beratung", href: "/beratung" },
      { label: "Kontakt", href: "/kontakt" },
    ],
    parent: { label: "Arbeitswelt", href: "/arbeitswelt-von-morgen" },
  },
];

export function editorialByHref(href: string) {
  return editorialPages.find((page) => page.href === href);
}

function menuLabel(title: string) {
  return title
    .replace(/^Podcast: /, "")
    .replace(/^Katalog: /, "")
    .replace(/^Beratung bei /, "")
    .replace(/^Beratung zu /, "")
    .replace(/^Beratung /, "");
}

export function editorialMenu(menu: NonNullable<EditorialPage["menu"]>) {
  return editorialPages
    .filter((page) => page.menu === menu)
    .map((page) => ({ label: menuLabel(page.title), href: page.href }))
    .sort((a, b) => a.label.localeCompare(b.label, "de"));
}
