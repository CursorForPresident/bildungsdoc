import { brandGroup, logo, photos, type Photo } from "@/lib/photos";

export type ProgramGroup = "schule" | "danach" | "orientierung";

export type Program = {
  slug: string;
  title: string;
  nav: string;
  kicker: string;
  group: ProgramGroup;
  summary: string;
  forWhom: string;
  points: string[];
  paragraphs: string[];
  note?: string;
  sourceUrl: string;
  image: Photo;
};

export const brand = {
  name: "bildungsdoc®",
  legalName: "bildungsdoc® academy Dresden",
  owner: "Horst Rindfleisch",
  tagline: "Ausland · Persönlichkeit · Zukunft",
  title: "Auslandsberatung Dresden: Schüleraustausch & Auslandsjahr",
  description:
    "Persönliche Auslandsberatung in Dresden oder online. Mit geprüften Partnern planen wir Auslandsjahr, Schüleraustausch oder Sprachreisen.",
  founded: "2007",
  counselingSince: "2015",
  minAge: "13",
  phoneDisplay: "0351 – 25 43 405",
  phoneHref: "tel:+493512543405",
  email: "info@bildungsdoc.de",
  vatId: "DE154893220",
  hours: [
    { label: "Montag–Freitag", value: "10:00–20:00 Uhr" },
    { label: "Samstag", value: "09:30–16:00 Uhr" },
  ],
  address: {
    lines: ["ABAKUS BC, 2. Etage", "Blasewitzer Straße 41", "01307 Dresden"],
    maps: "https://www.google.com/maps/place/bildungsdoc%C2%AE+academy/@51.0532249,13.7798566,15z",
  },
  cta: "Beratungstermin bei bildungsdoc® buchen – Büro Dresden oder Online",
  ctaShort: "Beratungstermin buchen",
  catalogUrl: "/katalog",
  filmUrl: "https://youtu.be/s42bcaY_Q-s",
  logo,
};

export const catalog = {
  title: "Gratis bildungsdoc® Katalog",
  lead: "Ausland, Persönlichkeit und Zukunft – kompakt zum Lesen oder nach Hause bestellt.",
  epaperUrl: "https://www.1kcloud.com/eps-g6F5MgpYb3w-l",
  image: {
    src: "https://www.bildungsdoc.de/wp-content/uploads/2026/07/bildungsdoc-auslandsjahr-programme-katalog-dresden-sachsen.jpg",
    alt: "Cover des bildungsdoc Katalogs zu Auslandsjahr und Programmen",
    width: 1600,
    height: 1200,
    position: "center",
    source: "bildungsdoc.de" as const,
  },
};

export const film = {
  title: "Einblicke in die Beratung",
  lead: "Kurzfilm zu Ausland, Persönlichkeit und dem Weg in die Beratung – ohne Verkaufsdruck.",
  youtubeId: "s42bcaY_Q-s",
};

export const programMenuGroups = [
  {
    label: "Während der Schulzeit",
    items: [
      { label: "Kurzprogramme", href: "/programme/kurzprogramme" },
      { label: "Schüleraustausch", href: "/programme/schueleraustausch" },
      { label: "Schülersprachreisen", href: "/programme/schuelersprachreisen" },
      { label: "USA Classic", href: "/programme/usa-classic" },
    ],
  },
  {
    label: "Nach der Schulzeit",
    items: [
      { label: "Abenteuerreisen", href: "/abenteuerreisen" },
      { label: "Au Pair", href: "/au-pair" },
      { label: "Auslandsjahr", href: "/programme/auslandsjahr" },
      { label: "Auslandspraktikum", href: "/programme/auslandspraktikum" },
      { label: "Freiwilligenarbeit", href: "/programme/freiwilligenarbeit" },
      { label: "Kurzprogramme im Ausland", href: "/kurzprogramme-im-ausland" },
      { label: "Sprachreisen Erwachsene", href: "/programme/sprachreisen-erwachsene" },
      { label: "Work & Travel", href: "/programme/work-and-travel" },
      { label: "WWOOFing", href: "/wwoofing" },
    ],
  },
  {
    label: "Orientierung",
    items: [
      { label: "Arbeitswelt", href: "/programme/arbeitswelt" },
      { label: "Arbeitswelt von morgen", href: "/arbeitswelt-von-morgen" },
      { label: "Förderung", href: "/programme/auslandsfoerderung" },
      { label: "Nach dem Abi", href: "/nach-dem-abi" },
      { label: "Studium oder Ausbildung", href: "/programme/studium-oder-ausbildung" },
    ],
  },
] as const;

export const programMenu = programMenuGroups.flatMap((group) => [...group.items]);

export const navigation = [
  { label: "Ablauf", href: "/ablauf" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/faq" },
  { label: "Über uns", href: "/ueber-uns" },
  { label: "Videos", href: "/videos" },
] as const;

export const bookingLabel = "Beratungstermin buchen ->";

export const hero = {
  eyebrow: "Auslandsberatung Dresden oder online",
  title: "Ausland · Persönlichkeit · Zukunft",
  lead: "bildungsdoc® begleitet seit 2015 junge Menschen ab 13 Jahren und ihre Eltern vor Ort in Dresden oder online. Von der Planung und Finanzierung mit Förderprogrammen bis zur Rückkehr.",
  image: photos.campusWalk,
  sides: [photos.libraryTrio, photos.classroom, photos.hikers, photos.passport],
};

export const audiences = [
  {
    title: "Für Schüler",
    image: photos.classroom,
    points: [
      "Lebensfreude und Abenteuer: neue Erfahrungen, eigene Erinnerungen, die Welt mit eigenen Augen.",
      "Wachsen und ausprobieren: Grenzen kennenlernen, Herausforderungen meistern, selbstständiger werden.",
      "Internationale Freundschaften, die über den Aufenthalt hinausreichen.",
    ],
    note: "Du allein entscheidest, wann dein Auslandsaufenthalt beginnt und wie lange er dauert: 1, 2, 3, 6 oder 12 Monate.",
  },
  {
    title: "Für Eltern",
    image: photos.counseling,
    points: [
      "Sicherheit und ein persönlicher Ansprechpartner in Dresden oder online.",
      "Transparente, ehrliche Beratung ohne Zeitdruck. Gemeinsam schauen wir, welcher Weg zu Kind und Familie passt.",
      "Ein sinnvoll geplanter Aufenthalt fördert Selbstständigkeit, Kommunikation, Problemlösung und interkulturelle Kompetenz.",
    ],
    note: "Kostenfreie Beratungen nur mit Terminvereinbarung.",
  },
];

export const pillars = [
  {
    index: "01",
    title: "Ausland erleben",
    means:
      "Den Mut haben, den eigenen Koffer zu packen, das vertraute Umfeld zu verlassen und den Alltag in einem anderen Land selbstständig zu meistern.",
    expect:
      "Neue Länder und Lebensweisen entdecken, Herausforderungen bewältigen, internationale Freundschaften schließen und die Welt aus anderen Perspektiven betrachten.",
  },
  {
    index: "02",
    title: "Persönlichkeit entwickeln",
    means:
      "Außerhalb des gewohnten Umfelds über sich hinauswachsen. Wer Herausforderungen in einem anderen Land selbst meistert, entwickelt Fähigkeiten, die sich im Klassenzimmer nur schwer vermitteln lassen.",
    expect:
      "Ein Auslandsjahr als Trainingslager: Stärken entdecken, Selbstvertrauen und Selbstständigkeit aufbauen, Probleme eigenverantwortlich lösen.",
  },
  {
    index: "03",
    title: "Zukunft gestalten",
    means:
      "Mit mehr Selbstbewusstsein, neuen Erfahrungen und einer klareren Vorstellung der eigenen Stärken zurückkehren und die eigene Zukunft aktiv gestalten.",
    expect:
      "Ob Berufswahl, Ausbildung oder Studium: Wer gelernt hat, Entscheidungen zu treffen und Verantwortung zu übernehmen, gestaltet den weiteren Weg bewusster.",
  },
];

export const competencies = [
  {
    title: "Interkulturelle Kompetenz und Empathie",
    text: "Andere Perspektiven, Kulturen und Lebensweisen verstehen und respektieren. Die Basis für die Zusammenarbeit in internationalen Teams.",
  },
  {
    title: "Selbstständigkeit und Problemlösung",
    text: "Eigenverantwortlich handeln, Entscheidungen treffen und Lösungen finden, wenn etwas nicht nach Plan läuft.",
  },
  {
    title: "Anpassungsfähigkeit und Resilienz",
    text: "Mit ungewohnten Situationen umgehen, an Herausforderungen wachsen und Rückschläge bewältigen.",
  },
  {
    title: "Kommunikation und Sprache",
    text: "Eine Fremdsprache nicht nur aus dem Lehrbuch, sondern täglich im echten Leben. Daraus entstehen Sprachsicherheit und Selbstvertrauen.",
  },
];

export const programs: Program[] = [
  {
    slug: "schuelersprachreisen",
    title: "Schülersprachreisen",
    nav: "Schülersprachreisen",
    kicker: "Während der Schulzeit · 11–20 Jahre",
    group: "schule",
    summary:
      "Eine Schülersprachreise verbessert die Sprache und stärkt Fähigkeiten für die Arbeitswelt von morgen: selbstständiger handeln, mit Unsicherheit umgehen, Selbstvertrauen und internationale Erfahrung.",
    forWhom: "Für Schülerinnen und Schüler von 11 bis 20 Jahren.",
    points: [
      "Nach zwei bis drei Wochen fällt die Angst, die Fremdsprache zu sprechen, weil gesprochen werden muss.",
      "Vormittags vier Stunden praxisnaher Sprachunterricht mit Fokus auf echte Kommunikation.",
      "Unterbringung je nach Alter, unter anderem in einer ausgewählten Gastfamilie.",
      "Englisch nicht nur im Unterricht, sondern den ganzen Tag.",
    ],
    paragraphs: [
      "Eltern sehen Sprachreisen als Investition in Persönlichkeit, Zukunftschancen und die berufliche Entwicklung ihres Kindes. Kommunikationsfähigkeit und Sprache im echten Alltag werden gleichzeitig trainiert.",
      "Internationale Freundschaften entstehen oft schon am ersten Tag. Wer merkt, allein im Ausland klarzukommen, nimmt eine der größten Hürden für alles, was danach kommt.",
    ],
    sourceUrl: "https://www.bildungsdoc.de/programme/schuelersprachreisen",
    image: photos.language,
  },
  {
    slug: "schueleraustausch",
    title: "Schüleraustausch, High School Year",
    nav: "Schüleraustausch",
    kicker: "Während der Schulzeit · 15–17 Jahre",
    group: "schule",
    summary:
      "Ein Schuljahr im Ausland ist ein Turbo für die persönliche Reife: Selbstständigkeit, Mut, Kommunikation und Problemlösung abseits des gewohnten Umfelds.",
    forWhom:
      "Du bist zwischen 15 und 17 Jahre alt und besuchst eine weiterführende Schule (Gymnasium, Realschule, Oberschule oder Fachoberschule).",
    points: [
      "Bei G8 nach der 9. und 10. Klasse, bei G9 nach der 10. und 11. Klasse. Ober- und Realschüler nach der 10. Klasse.",
      "Für englisch- oder französischsprachige Länder mindestens drei Jahre Sprachunterricht. Für Südamerika die Grundlagen in Spanisch oder Portugiesisch.",
      "Solide Gesundheit. Bei den Noten zählen Ausdauer und Lernwille, kein reiner Einserschnitt.",
      "Eine Freistellung gibt es für Gymnasiasten nur, wenn vor der Abreise keine Versetzungsgefährdung besteht. Die Anerkennung hängt von Bundesland, Schulform und Leistung ab.",
      "Schüler-AuslandsBAföG ist auf der Förderseite ein Zuschuss. Beträge stehen hier nicht. bildungsdoc berät zur Beantragung.",
    ],
    paragraphs: [
      "Für Schüler stehen Abenteuer, internationale Freundschaften, eine High School und fließendes Sprechen im Vordergrund. Für Eltern haben Sicherheit, Betreuung im Gastland, geprüfte Gastfamilien und eine transparente Finanzierung Priorität. Für beide zählt, dass die Schule zu Hause ohne Leistungsabfall fortgesetzt werden kann.",
      "bildungsdoc berät auch alleinerziehende Mütter mit Wohngeld oder Bürgergeld-Aufstockung. Förderprogramme sind so gestaltet, dass fast jeder Schüler ein Auslandsschuljahr verwirklichen kann. In der Beratung geht es auch um einen Nebenjob bis zur Abreise.",
      "Sprich vor der Bewerbung, egal ob für 1, 3, 5 oder 10 Monate, früh mit Schulleitung oder Oberstufenberatung.",
    ],
    note: "Auf der Seite heißt es, fast alle Jugendlichen sagen nach der Rückkehr: „Das war die beste Zeit meines Lebens.“ Das ist die Formulierung von bildungsdoc, kein namentliches Einzelzitat.",
    sourceUrl: "https://www.bildungsdoc.de/programme/schueleraustausch",
    image: photos.classroom,
  },
  {
    slug: "usa-classic",
    title: "USA Classic",
    nav: "USA Classic",
    kicker: "Während der Schulzeit · High School Year",
    group: "schule",
    summary:
      "Empfohlener Weg für den Schüleraustausch: High School in den USA, Gastfamilie ohne Bezahlung, Beratung in Dresden oder online.",
    forWhom: "Für Schülerinnen und Schüler von 15 bis 17 Jahren an einer weiterführenden Schule.",
    points: [
      "Dauern auf der Schüleraustausch-Seite: 4–8 Wochen, ein Term, ein Semester oder ein Schuljahr. Im Schulgespräch auch 1, 3, 5 oder 10 Monate.",
      "Regionenwahl oft gegen Aufpreis, ohne Garantie. Ohne Gastfamilie dort wird der Aufpreis erstattet und im Land platziert.",
      "Gastfamilien nehmen ohne Bezahlung auf. Prüfungen, Mentorin und eine Hotline rund um die Uhr beschreibt die Schüleraustausch-Seite.",
      "Select heißt Wunschschule und damit Wunschregion. Die passende Familie gilt als wichtiger als der Ort.",
    ],
    paragraphs: [
      "USA Classic ist der empfohlene Weg, solange die Schule noch läuft. Nach dem Abi führt die Beratung ins Auslandsjahr, nicht in dasselbe Schulprogramm.",
      "Gastfamilien nehmen ohne Bezahlung auf. Select heißt Wunschschule und damit die Region. Die passende Familie gilt als wichtiger als der Ort.",
    ],
    note: "Organisation und Konditionen liegen beim Veranstalter mit Sitz in Deutschland. Die Beratung in Dresden oder online wählt den passenden Weg.",
    sourceUrl: "https://www.bildungsdoc.de/programme/usa-classic",
    image: photos.schoolBus,
  },
  {
    slug: "kurzprogramme",
    title: "Kurzprogramme im Ausland",
    nav: "Kurzprogramme",
    kicker: "Schnuppern · von einer Woche bis mehrere Monate",
    group: "schule",
    summary:
      "Kurzprogramme, um internationale Luft zu schnuppern, Neues zu entdecken und Lust auf längere Aufenthalte zu bekommen. Die Dauer richtet sich nach den Plänen, oft in den Sommerferien oder zwischen Abitur und Studium.",
    forWhom: "Für den ersten Schritt allein ins Ausland und für kurze Auszeiten.",
    points: [
      "Adventure Tours, 12–35 Tage.",
      "Colleges im Ausland, 2–12 Monate, zur Berufsorientierung.",
      "Freiwilligenarbeit ab 2 Wochen.",
      "Auslandspraktika ab 2 Wochen.",
      "Schulaufenthalt im Ausland, 4–8 Wochen, Schnupper-High-School in den Sommerferien.",
      "Sprachkurse ab 1 Woche.",
    ],
    paragraphs: [
      "Kurzprogramme sind zum Schnuppern da: internationale Luft, neue Kulturen und oft der Einstieg in längere Aufenthalte. Die Dauer folgt den Plänen, häufig in den Sommerferien oder zwischen Abitur und Studium.",
      "Typische Fenster: 1 bis 4 Wochen für Sprachkurse, Summer Schools oder kompakte Freiwilligenprojekte. 2 bis 8 Wochen für Adventure Tours, Praktika, WWOOFing oder Schulaufenthalte. Ab etwa einem Monat auch Kombinationen mit dem Intelligenten Work & Travel.",
      "bildungsdoc berät zur Auswahl statt zu einem Standardpaket. Geprüfte Partner, Notfallkontakte, Gastfamilie oder Wohnheim und Versicherungsschutz werden vor der Abreise eingeordnet.",
    ],
    sourceUrl: "https://www.bildungsdoc.de/programme/kurzprogramme",
    image: photos.hikers,
  },
  {
    slug: "auslandsjahr",
    title: "Auslandsjahr nach dem Abitur",
    nav: "Auslandsjahr",
    kicker: "Nach der Schulzeit · 1, 3, 6 oder 12 Monate",
    group: "danach",
    summary:
      "Eine Orientierungs- und Praxisphase zwischen Schule und Studium oder Ausbildung. Keine Pause vom Leben, sondern ein Schritt hinein ins eigene Leben.",
    forWhom: "Für Abiturientinnen und Abiturienten, die nicht planlos in den nächsten Abschnitt starten wollen.",
    points: [
      "Wege über die Beratung: Intelligentes Work & Travel, Freiwilligenarbeit, Auslandspraktikum, Sprachreisen.",
      "Die Dauer bestimmst du. Bei den meisten Programmen gibt es flexible Starttermine.",
      "Alle Wege laufen über zwei geprüfte, etablierte Partnerorganisationen.",
      "Auch nach der Rückkehr bleibt bildungsdoc ansprechbar.",
    ],
    paragraphs: [
      "Die Formel Abitur, Studium, sicherer Job funktioniert nicht mehr automatisch. KI und Automatisierung verändern Berufsfelder. Unverzichtbar bleiben Menschen, die Lösungen entwickeln, Zusammenhänge erkennen, Entscheidungen treffen und zwischenmenschlich überzeugen.",
      "Im Ausland trainierst du Selbstständigkeit, Problemlösung, Resilienz, interkulturelle Kommunikation und Anpassungsfähigkeit. Der Aufenthalt schafft Abstand zum Schulalltag und schärft den Blick für eigene Stärken, bevor Ausbildung oder Studium beginnen.",
    ],
    note: "bildungsdoc berät bewusst nicht zu Au Pair. Die Begründung auf der Seite: Als Au Pair ist der Alltag vorgegeben, mit verbindlicher Kinderbetreuung und wenig Selbstbestimmung. Nach dem Abi sucht die Beratung Freiheit und Orientierung, keine neue Abhängigkeit.",
    sourceUrl: "https://www.bildungsdoc.de/programme/auslandsjahr",
    image: photos.passport,
  },
  {
    slug: "work-and-travel",
    title: "Intelligentes Work & Travel",
    nav: "Work & Travel",
    kicker: "Nach der Schulzeit · Arbeiten, Reisen, Orientierung",
    group: "danach",
    summary:
      "Flexibles Reisen und Arbeiten, verbunden mit Berufsorientierung und Persönlichkeitsentwicklung. Kein starres Standardprogramm, sondern ein Plan aus dem Beratungsgespräch.",
    forWhom:
      "Für Abiturientinnen und Abiturienten. Für deutsche Staatsbürger liegt das Working-Holiday-Visum in den meisten Ländern zwischen 18 und 30 Jahren. Kanada und Australien erlauben die Antragstellung unter bestimmten Bedingungen bis 35.",
    points: [
      "Bezahlte Arbeit vor Ort, Sprachpraxis und Freiheit, verschiedene Arbeitsbereiche kennenzulernen.",
      "Englisch als Umgangssprache, nicht als Lehrbuchübung.",
      "Vorbereitung auf Selbstständigkeit, internationale Erfahrung und den Arbeitsmarkt von morgen.",
      "Zwei zertifizierte Partnerorganisationen unterstützen in der Bewerbung, bei der Organisation und im Gastland.",
    ],
    paragraphs: [
      "bildungsdoc verbindet Work and Travel mit Selbstständigkeit, Berufsorientierung, internationaler Erfahrung und Persönlichkeitsentwicklung. Die Beratung in Dresden oder online läuft ohne Entscheidungsdruck, für junge Erwachsene und Eltern.",
      "Viele wissen nach dem Abi noch nicht, welcher Job passt, welche Stärken in ihnen stecken und ob Studium oder Ausbildung der richtige Weg ist. Das Jahr ist auf der Seite keine Pause, sondern eine bewusste Entscheidung.",
    ],
    sourceUrl: "https://www.bildungsdoc.de/programme/work-and-travel",
    image: photos.courtyard,
  },
  {
    slug: "freiwilligenarbeit",
    title: "Freiwilligenarbeit",
    nav: "Freiwilligenarbeit",
    kicker: "Nach der Schulzeit · ab etwa zwei Wochen",
    group: "danach",
    summary:
      "Engagement in sozialen, ökologischen oder bildungsbezogenen Projekten. Internationale Teams, Verantwortung und ein Baustein für Lebenslauf und Orientierung.",
    forWhom: "Für Schüler, Abiturientinnen und Abiturienten und ihre Eltern.",
    points: [
      "Einsatzfelder reichen vom Unterrichten an Dorfschulen über Wildtier-Schutz bis zum Meeresschutz. Die Passung hängt von den eigenen Stärken ab, nicht nur vom Reiseziel.",
      "Keine vorgefertigten Katalogprojekte. Stärken, Interessen und Zukunftsziele stehen im Mittelpunkt.",
      "Für Eltern: Notfallmanagement, Versicherung, Unterkünfte und Ansprechpartner vor Ort werden im Detail besprochen.",
    ],
    paragraphs: [
      "Freiwilligenarbeit fördert Eigenverantwortung, interkulturelle Kompetenz und Problemlösung, Fähigkeiten, die Schule und Universität kaum vermitteln. Wer das vertraute Umfeld verlässt, gewinnt Selbstbewusstsein und eine klarere Orientierung.",
      "bildungsdoc begleitet von der ersten Orientierung über die Wahl sicherer Auslandszeiten bis zum Aufbau dieser Kompetenzen.",
    ],
    sourceUrl: "https://www.bildungsdoc.de/programme/freiwilligenarbeit",
    image: photos.libraryGroup,
  },
  {
    slug: "sprachreisen-erwachsene",
    title: "Sprachreisen für Erwachsene",
    nav: "Sprachreisen Erwachsene",
    kicker: "16+, 30+ und 50+",
    group: "danach",
    summary:
      "Mehr als Sprachunterricht. Abstand vom Alltag, Kultur, Selbstvertrauen und eine Sprache, die im Beruf trägt. Englisch ist in vielen Unternehmen bereits Arbeitssprache.",
    forWhom: "Für Erwachsene, auch 16+, 30+ und 50+.",
    points: [
      "Internationale Freundschaften, neue Kulturen, persönliches Wachsen.",
      "Sprechhemmungen abbauen und spontan reagieren.",
      "KI kann übersetzen. Sie ersetzt nicht Vertrauen, Verhandlung und persönliche Gespräche.",
    ],
    paragraphs: [
      "Arbeitnehmer buchen Sprachreisen, um beruflich mitzuhalten und Englisch, Spanisch oder Französisch zu verbessern. In technologieorientierten Unternehmen und durch Fachkräfte aus dem Ausland wird interne Kommunikation zunehmend englisch.",
      "Was die Reise zusätzlich trainiert: Eigeninitiative, Selbstständigkeit, Anpassungsfähigkeit, Kommunikationsstärke, internationale Erfahrung.",
    ],
    sourceUrl: "https://www.bildungsdoc.de/programme/sprachreisen-erwachsene",
    image: photos.libraryTrio,
  },
  {
    slug: "auslandspraktikum",
    title: "Auslandspraktikum",
    nav: "Auslandspraktikum",
    kicker: "Berufserfahrung · ab etwa zwei Wochen",
    group: "danach",
    summary:
      "Arbeiten im Ausland, reale Erfahrung und persönliche Entwicklung. Unternehmen nehmen Auslandserfahrung und Sprachkenntnisse in Anforderungsprofile auf.",
    forWhom: "Für junge Menschen, die Fachpraxis und Sprache verbinden wollen.",
    points: [
      "Praktika unter anderem in Europa, USA, Kanada und Ozeanien, auch kombiniert mit Sprachkurs oder Intelligentem Work & Travel.",
      "Gefragte Felder auf der Seite: Marketing, PR und digitale Medien; Hotel, Tourismus und Events; Vertrieb und International Business; Umwelt, Nachhaltigkeit und NGO-Projekte.",
      "Belastbarkeit, Eigeninitiative, Anpassungsfähigkeit, interkulturelle Kompetenz, Selbstständigkeit.",
    ],
    paragraphs: [
      "Ein Praktikum zeigt Berufserfahrung im internationalen Umfeld, Fachvokabular, Selbstbewusstsein und ein Netzwerk. bildungsdoc berät nicht zu einem Standardprogramm, sondern zum persönlichen Weg.",
      "Auf der Seite steht: Unternehmen suchen keine perfekten Lebensläufe. Sie suchen starke Persönlichkeiten mit Erfahrung.",
    ],
    sourceUrl: "https://www.bildungsdoc.de/programme/auslandspraktikum",
    image: photos.lecture,
  },
  {
    slug: "studium-oder-ausbildung",
    title: "Studium oder Ausbildung",
    nav: "Studium oder Ausbildung",
    kicker: "Orientierung nach dem Abitur",
    group: "orientierung",
    summary:
      "Die Frage ist nicht nur Studium oder Ausbildung, sondern welcher Weg die Persönlichkeit entwickelt und zukunftssicher macht. KI übernimmt standardisierte Aufgaben. Gefragt sind Anpassungsfähigkeit, internationale Erfahrung und Problemlösung.",
    forWhom: "Für Abiturientinnen und Abiturienten vor der Entscheidung.",
    points: [
      "Ein Studium lohnt sich, wo Spezialisierung zählt: unter anderem Medizin, Ingenieurwesen, Psychologie, Data Science, KI und Robotik, erneuerbare Energien.",
      "Eine Ausbildung passt, wenn du praktisch anpackst, früh Geld verdienst und Verantwortung übernimmst. Genannt werden Handwerk 4.0, Technik, IT-Anwendung, digitale Prozesse, Gesundheit und Projektmanagement.",
      "Ein reiner Bachelor ohne Praxis reicht heute selten. Ein Auslandsjahr kann die Entscheidung vorbereiten.",
    ],
    paragraphs: [
      "Studium: Theorie, Analyse, späterer Einstieg, meist unvergütet, außer im dualen Studium. Ausbildung: Praxis ab dem ersten Tag, festes Ausbildungsgehalt.",
      "Viele entscheiden unter Druck der Erwartungen. Die Folge auf der Seite: Überforderung, Orientierungslosigkeit und spätere Abbrüche. bildungsdoc berät auch nach einem Abbruch von Schule, Ausbildung oder Studium.",
    ],
    sourceUrl: "https://www.bildungsdoc.de/programme/studium-oder-ausbildung",
    image: photos.lecture,
  },
  {
    slug: "arbeitswelt",
    title: "Arbeitswelt von morgen",
    nav: "Arbeitswelt",
    kicker: "Warum der Aufenthalt mehr ist als eine Reise",
    group: "orientierung",
    summary:
      "Gute Noten und Fachwissen bleiben wichtig. Allein reichen sie oft nicht mehr. Unternehmen suchen Menschen, die kommunizieren, Verantwortung übernehmen, Probleme lösen und mit unterschiedlichen Herkünften zusammenarbeiten.",
    forWhom: "Für Familien, die den Aufenthalt als Vorbereitung auf Beruf und Studium verstehen.",
    points: [
      "Zukunftskompetenzen entstehen im Alltag im Ausland, nicht als Kursmodul.",
      "Dazu gehören interkulturelle Kompetenz, Selbstständigkeit, Resilienz und Sprachsicherheit.",
      "Ein Elternabend in Dresden behandelt, wie Kinder auf diese Arbeitswelt vorbereitet werden.",
    ],
    paragraphs: [
      "Eine starke Persönlichkeit wird für die berufliche Zukunft wichtiger. Der Aufenthalt ist auf der Startseite kein Urlaub vom Leben, sondern Training für genau diese Kompetenzen.",
      "Details zum Konzept stehen auf der Seite Arbeitswelt von morgen. Die Beratung in Dresden oder online übersetzt das in ein konkretes Programm.",
    ],
    sourceUrl: "https://www.bildungsdoc.de/programme/arbeitswelt",
    image: photos.libraryGroup,
  },
  {
    slug: "auslandsfoerderung",
    title: "Auslandsförderung",
    nav: "Förderung",
    kicker: "Finanzierung · Zuschüsse und Stipendien",
    group: "orientierung",
    summary:
      "Ein Aufenthalt muss keine Frage des Geldbeutels sein. bildungsdoc hilft aus Dresden, staatliche Förderungen, Stipendien und Zuschüsse zu sortieren. Für die Zeit während und nach der Schulzeit.",
    forWhom: "Für Familien, die Schüleraustausch, Sprachreise, Praktikum, Work & Travel oder ein Auslandsstudium finanzieren.",
    points: [
      "Schüler-AuslandsBAföG ist ein Zuschuss und muss, anders als Studenten-BAföG, nicht zurückgezahlt werden.",
      "Gefördert werden Schüler nach der 9. und 10. Klasse (G8), nach der 10. und 11. Klasse (G9) sowie Ober- und Realschüler nach der 10. Klasse, bei mindestens einem Schulhalbjahr.",
      "Schüler-AuslandsBAföG hängt von weiteren Kriterien ab. Beträge stehen hier nicht.",
      "AuslandsBAföG fürs Studium, Erasmus+, das Europäische Solidaritätskorps, DAAD, Begabtenförderungswerke und Fulbright werden in der Beratung sortiert. Beträge stehen hier nicht.",
    ],
    paragraphs: [
      "Zuständig fürs Schüler-AuslandsBAföG sind 13 BAföG-Ämter, abhängig vom Zielland. Den Antrag möglichst früh stellen, oft mindestens sechs Monate vor Abreise.",
      "Die Beratung sortiert, welche Wege zur eigenen Situation passen: Schüler-AuslandsBAföG, AuslandsBAföG, Erasmus+, Solidaritätskorps, DAAD, Begabtenförderung und Fulbright. Beträge stehen auf dieser Website nicht.",
    ],
    sourceUrl: "https://www.bildungsdoc.de/programme/auslandsfoerderung",
    image: photos.session,
  },
];

export const processSteps = [
  {
    index: "01",
    title: "Unverbindlich Kontakt aufnehmen",
    text: "Kurzes Formular oder Anruf. Kostenfreie Beratungen nur mit Termin. Wenn innerhalb von zwei Werktagen kein Rückruf kommt, kurz selbst anrufen.",
  },
  {
    index: "02",
    title: "Beratung in Dresden oder online",
    text: "Zu Aufenthalten während und nach der Schulzeit. Montag bis Freitag 10:00–20:00 Uhr, Samstag 09:30–16:00 Uhr. Für längere Aufenthalte ist vielen Familien ein Ansprechpartner in Mitteldeutschland wichtig.",
  },
  {
    index: "03",
    title: "Finanzierung klären",
    text: "Beratung zu Finanzierungsmöglichkeiten, unter anderem Schüler-AuslandsBAföG für den Schüleraustausch, außerdem Stipendien und weitere Zuschüsse.",
  },
  {
    index: "04",
    title: "In Ruhe zu Hause entscheiden",
    text: "Keine Programme von der Stange. Ziele, Persönlichkeit und Voraussetzungen werden gemeinsam sortiert. Entschieden wird in der Familie, ohne Zeitdruck.",
  },
  {
    index: "05",
    title: "Partner, Aufenthalt, Rückkehr",
    text: "Vermittelt wird an langjährige, geprüfte Partnerorganisationen. Organisation und Durchführung liegen beim Veranstalter mit Sitz in Deutschland. bildungsdoc begleitet bis zur Rückkehr. Beim Vertrag gelten die AGB des Veranstalters.",
  },
];

export const facts = [
  { label: "Gegründet in Dresden", value: "2007" },
  { label: "Persönliche Begleitung seit", value: "2015" },
  { label: "Junge Menschen ab", value: "13 Jahren" },
  { label: "Beratung Mo–Fr", value: "10–20 Uhr" },
];

export const guarantees = [
  "Ausschließlich langjährige, geprüfte Partnerorganisationen.",
  "Ehrliche Beratung. Konditionen klärt der Termin, Beträge stehen auf dieser Website nicht.",
  "Veranstalter mit Sitz in Deutschland, damit deutsches Reiserecht gilt.",
  "Persönliche Beratung im Büro Dresden oder online, für Dresden, Sachsen und Mitteldeutschland.",
];

export const faqIntro = {
  title: "Fragen zur Auslandsberatung",
  paragraphs: [
    "Hier finden sich kurze Einstiegsfragen und darunter die ausführliche Liste zu Sicherheit, Gastfamilie, Schule, Kostenrahmen, Heimweh, Organisation, Betreuung, Kontakt, Freizeit und Rückkehr.",
    "Die Suche filtert die ausführlichen Fragen. Beträge stehen in keiner Antwort.",
  ],
};

export const faq = [
  {
    question: "Wo finde ich eine persönliche Beratung für ein Auslandsjahr in Dresden und Sachsen?",
    answer:
      "bildungsdoc bietet persönliche Beratung im Büro in Dresden sowie online an. Beratungszeiten sind Montag bis Freitag von 10 bis 20 Uhr, Samstag von 9:30 bis 16 Uhr. Beraten werden Schüler und Jugendliche mit ihren Eltern aus Dresden, Sachsen und ganz Mitteldeutschland, bei Planung und Finanzierung.",
  },
  {
    question: "Warum ist bildungsdoc als Auslandsberatung in Mitteldeutschland besonders?",
    answer:
      "Die Beratung verbindet den Standort Dresden mit langjähriger Erfahrung in der Persönlichkeitsentwicklung. Es geht nicht darum, irgendein Programm zu finden, sondern den Aufenthalt, der zur Persönlichkeit, zur Lebenssituation und zu den Zukunftsplänen passt.",
  },
  {
    question: "Welche Auslandsaufenthalte bietet die Beratung?",
    answer:
      "Unter anderem Schüleraustausch und High School, Schülersprachreisen, Kurzprogramme, Auslandsjahr nach dem Abitur, Intelligentes Work & Travel, Freiwilligenarbeit, Auslandspraktika und Sprachreisen für Erwachsene. Dazu Orientierung zu Studium oder Ausbildung und zu Förderungen.",
  },
  {
    question: "Was bringt ein Auslandsjahr für die Persönlichkeitsentwicklung?",
    answer:
      "Junge Menschen orientieren sich in einer neuen Umgebung, treffen Entscheidungen, kommunizieren und lösen Herausforderungen oft selbst. Dadurch wachsen Selbstständigkeit, Selbstvertrauen, Anpassungsfähigkeit, Problemlösung und interkulturelle Kompetenz.",
  },
  {
    question: "Warum hilft ein Auslandsjahr bei der Berufsorientierung?",
    answer:
      "Ein längerer Aufenthalt schafft Abstand zum bisherigen Alltag und konfrontiert mit neuen Aufgaben, Menschen und Lebensmodellen. Eigene Stärken, Interessen und Fähigkeiten werden klarer. Das hilft bei Entscheidungen über Ausbildung, Studium und Beruf.",
  },
  {
    question: "Was kostet die Beratung?",
    answer:
      "Die Beratung ist kostenfrei und nur mit Termin. Beträge stehen hier nicht. Konditionen des Aufenthalts klärt der Termin.",
  },
  {
    question: "Ist ein Auslandsjahr nur etwas für Familien mit hohem Einkommen?",
    answer:
      "Nein. bildungsdoc berät auch Familien mit Wohngeld oder Bürgergeld-Aufstockung. Schüler-AuslandsBAföG, Stipendien und weitere Zuschüsse werden in der Beratung sortiert. Beträge stehen hier nicht.",
  },
  {
    question: "Wie wird ein High School Year finanziert?",
    answer:
      "Die Beratung ist kostenfrei. Zuschüsse und die Konditionen des Veranstalters werden im Termin sortiert. Beträge stehen hier nicht.",
  },
  {
    question: "Kann ich beim USA Classic die Region aussuchen?",
    answer:
      "Eine Region lässt sich oft nennen, ohne Garantie. Liegt dort keine Gastfamilie, wird im Land platziert. Die passende Familie gilt als wichtiger als der Ort.",
  },
  {
    question: "Wie werden die Gastfamilien beim Schüleraustausch geprüft?",
    answer:
      "Neue Familien werden über Schulen, Vereine und Gemeinden gewonnen. Geprüft werden unter anderem Bonität, Toleranz, Führungszeugnisse der Volljährigen und ein Psychologengespräch, dazu Wohnung und Zeit. Danach gibt es Überprüfungen und monatliches Schüler-Feedback.",
  },
  {
    question: "Was passiert, wenn die Gastfamilie nicht passt?",
    answer:
      "Zuerst das Gespräch, die Mentorin vor Ort vermittelt. Ein Wechsel ist die letzte Option. Einen weiteren Ablauf veröffentlicht die Schüleraustausch-Seite nicht.",
  },
];

export const statement = {
  text: "Ein Auslandsaufenthalt ist mehr als eine Reise. Junge Menschen entdecken ihre Stärken, gewinnen Selbstvertrauen und wachsen über sich hinaus. Auch die Familie wächst daran. Der Zusammenhalt wird stärker. Gemeinsam finden wir das passende Programm, ganz ohne Entscheidungsdruck.",
  aside:
    "Ein Auslandsjahr ist ein Turbo in der persönlichen Entwicklung und eine Vorbereitung auf die Arbeitswelt von morgen. Darauf liegt der Fokus der Beratung.",
  image: brandGroup,
};

export const gallery = [
  brandGroup,
  photos.campusWalk,
  photos.hikers,
  photos.libraryTrio,
  photos.classroom,
  photos.passport,
  photos.libraryGroup,
  photos.courtyard,
];

export const impressum = {
  sourceUrl: "https://www.bildungsdoc.de/impressum",
  blocks: [
    {
      title: "Anbieter",
      paragraphs: [
        "bildungsdoc® academy Dresden",
        "Inh. Horst Rindfleisch",
        "ABAKUS BC, Blasewitzer Straße 41",
        "01307 Dresden",
        "Deutschland",
      ],
    },
    {
      title: "Kontakt",
      paragraphs: ["Fon: +49 (0) 351 – 25 43 405", "E-Mail: info@bildungsdoc.de"],
    },
    {
      title: "Umsatzsteuer-ID",
      paragraphs: [
        "Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz: DE154893220",
      ],
    },
    {
      title: "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV",
      paragraphs: [
        "Horst Rindfleisch",
        "ABAKUS BC, Blasewitzer Straße 41",
        "01307 Dresden",
        "Deutschland",
      ],
    },
    {
      title: "Quellennachweis Bilder",
      paragraphs: [
        "Fotografien von pexels.com. Eigenes Bildmaterial von bildungsdoc.de: das Eulenlogo, das Gruppenfoto an der Golden Gate Bridge und die Katalogabbildung. Zur Verfügung gestelltes Bildmaterial von Bildungsanbietern bleibt als solches gekennzeichnet.",
      ],
    },
    {
      title: "Hinweis zum Angebot",
      paragraphs: [
        "Auf der Website werden Auslandsangebote von Partnerorganisationen (Veranstalter) von bildungsdoc® academy vorgestellt. bildungsdoc® academy führt auf Kundenwunsch Beratungen zu diesen Angeboten durch, vermittelt diese und macht gegebenenfalls auch den Vertragsabschluss. Beim Vertragsabschluss gelten immer die AGB des jeweiligen Veranstalters. Den Kunden entstehen durch Beratung und Vermittlung keinerlei zusätzliche Kosten. Es gelten immer die Programmpreise in den Veranstalterkatalogen, ohne weitere Servicegebühr. Die komplette Organisation und Durchführung des Auslandsaufenthaltes erfolgt durch den jeweiligen Veranstalter. Der Kunde bezahlt die Kosten des Aufenthalts an den Veranstalter. bildungsdoc academy® hat nur Veranstalter mit Sitz in Deutschland ausgewählt. Damit gilt das kundenfreundliche deutsche Reiserecht.",
        "Der Inhaber ist alleiniger Entscheidungsträger bei bildungsdoc® academy.",
      ],
    },
    {
      title: "Haftung für Inhalte",
      paragraphs: [
        "Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Wir sind als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.",
      ],
    },
    {
      title: "Haftung für Links",
      paragraphs: [
        "Unser Angebot enthält Links zu externen Webseiten Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar. Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.",
      ],
    },
    {
      title: "Urheberrecht",
      paragraphs: [
        "Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet. Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Insbesondere werden Inhalte Dritter als solche gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.",
      ],
    },
    {
      title: "Keine Abmahnung ohne vorherigen Kontakt",
      paragraphs: [
        "Sollte der Inhalt oder die Aufmachung dieser Seite Rechte Dritter oder gesetzliche Bestimmungen verletzen, so bitten wir um eine entsprechende Nachricht ohne Kostennote. Wir garantieren, dass zu Recht beanstandete Passagen unverzüglich entfernt werden, ohne dass von Ihrer Seite die Einschaltung eines Rechtsbeistandes erforderlich ist.",
      ],
    },
  ],
};

export const cardLines: Record<string, string> = {
  schuelersprachreisen:
    "Eine Schülersprachreise verbessert die Sprache und stärkt Fähigkeiten für die Arbeitswelt von morgen.",
  schueleraustausch: "Ein Schuljahr im Ausland ist ein Turbo für die persönliche Reife.",
  "usa-classic": "Empfohlener Weg im Schüleraustausch: High School und Gastfamilie ohne Bezahlung.",
  kurzprogramme: "Kurzprogramme, um internationale Luft zu schnuppern.",
  auslandsjahr: "Eine Orientierungs- und Praxisphase zwischen Schule und Studium oder Ausbildung.",
  "work-and-travel":
    "Flexibles Reisen und Arbeiten, verbunden mit Berufsorientierung und Persönlichkeitsentwicklung.",
  freiwilligenarbeit: "Engagement in sozialen, ökologischen oder bildungsbezogenen Projekten.",
  "sprachreisen-erwachsene":
    "Mehr als Sprachunterricht. Abstand vom Alltag, Kultur, Selbstvertrauen und eine Sprache, die im Beruf trägt.",
  auslandspraktikum: "Arbeiten im Ausland, reale Erfahrung und persönliche Entwicklung.",
  "studium-oder-ausbildung": "Welcher Weg die Persönlichkeit entwickelt und zukunftssicher macht.",
  arbeitswelt: "Gute Noten und Fachwissen bleiben wichtig. Allein reichen sie oft nicht mehr.",
  auslandsfoerderung: "Ein Aufenthalt muss keine Frage des Geldbeutels sein.",
};

export function programBySlug(slug: string) {
  return programs.find((program) => program.slug === slug);
}

export const groupLabels: Record<ProgramGroup, string> = {
  schule: "Während der Schulzeit",
  danach: "Nach der Schulzeit",
  orientierung: "Orientierung und Finanzierung",
};
