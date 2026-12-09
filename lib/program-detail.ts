export type ProgramDetail = {
  audience: string;
  duration: string;
  process: string;
  daily: string;
  care: string;
};

export const programDetails: Record<string, ProgramDetail> = {
  schuelersprachreisen: {
    audience: "Für Schülerinnen und Schüler von 11 bis 20 Jahren.",
    duration:
      "Die Seite beschreibt, dass nach zwei bis drei Wochen die Angst fällt, die Fremdsprache zu sprechen, weil gesprochen werden muss. Eine weitere Katalogdauer steht dort nicht.",
    process:
      "Vormittags vier Stunden praxisnaher Sprachunterricht mit Fokus auf echte Kommunikation. Die Unterbringung richtet sich nach dem Alter, unter anderem in einer ausgewählten Gastfamilie.",
    daily:
      "Englisch nicht nur im Unterricht, sondern den ganzen Tag. Internationale Freundschaften entstehen oft schon am ersten Tag.",
    care: "Die Unterbringung ist ausgewählt. Die Beratung dazu läuft in Dresden oder online.",
  },
  schueleraustausch: {
    audience:
      "Du bist zwischen 15 und 17 Jahre alt und besuchst eine weiterführende Schule, Gymnasium, Realschule, Oberschule oder Fachoberschule.",
    duration:
      "Im Gespräch mit der Schule kommen 1, 3, 5 oder 10 Monate vor. Bei G8 nach der 9. und 10. Klasse, bei G9 nach der 10. und 11. Ober- und Realschule nach der 10. Klasse.",
    process:
      "Sprich vor der Bewerbung mit Schulleitung oder Oberstufenberatung. Eine Freistellung gibt es für Gymnasiasten nur ohne Versetzungsgefährdung. Die Anerkennung hängt von Bundesland, Schulform und Leistung ab.",
    daily:
      "Für Schüler stehen Abenteuer, internationale Freundschaften, eine High School und fließendes Sprechen im Vordergrund.",
    care: "Für Eltern haben Sicherheit, Betreuung im Gastland und geprüfte Gastfamilien Priorität. Summen zur Förderung stehen hier nicht.",
  },
  kurzprogramme: {
    audience: "Für den ersten Schritt allein ins Ausland und für kurze Auszeiten, oft in den Sommerferien oder zwischen Abitur und Studium.",
    duration:
      "Adventure Tours 12 bis 35 Tage. Colleges 2 bis 12 Monate. Freiwilligenarbeit und Auslandspraktika ab 2 Wochen. Schulaufenthalt 4 bis 8 Wochen. Sprachkurse ab 1 Woche.",
    process:
      "Typisch sind 1 bis 4 Wochen für Sprachkurse, Summer Schools oder kompakte Freiwilligenprojekte, und 2 bis 8 Wochen für Adventure Tours, Praktika oder Schulaufenthalte auf Zeit. Ab etwa einem Monat auch Kombinationen mit dem Intelligenten Work & Travel.",
    daily: "Kurzprogramme sind zum Schnuppern da. Einen Tagesplan veröffentlicht die Seite nicht.",
    care: "Bei den geprüften Partnern gibt es rund um die Uhr Notfallkontakte. Unterkünfte sind Gastfamilien oder Wohnheime nach Qualitätsstandards.",
  },
  auslandsjahr: {
    audience: "Für Abiturientinnen und Abiturienten, die nicht planlos in den nächsten Abschnitt starten wollen.",
    duration: "1, 3, 6 oder 12 Monate. Die Dauer bestimmst du. Bei den meisten Programmen gibt es flexible Starttermine.",
    process:
      "Wege über die Beratung: Intelligentes Work & Travel, Freiwilligenarbeit, Auslandspraktikum, Sprachreisen. Alle Wege laufen über zwei geprüfte Partnerorganisationen. Namen stehen hier nicht.",
    daily:
      "Im Ausland trainierst du Selbstständigkeit, Problemlösung, Resilienz, interkulturelle Kommunikation und Anpassungsfähigkeit. Der Aufenthalt schafft Abstand zum Schulalltag.",
    care: "Auch nach der Rückkehr bleibt bildungsdoc ansprechbar. Au Pair ist kein Angebot der Beratung.",
  },
  "work-and-travel": {
    audience:
      "Für Abiturientinnen und Abiturienten. Das Working-Holiday-Visum liegt für deutsche Staatsbürger in den meisten Ländern zwischen 18 und 30 Jahren. Kanada und Australien erlauben die Antragstellung unter bestimmten Bedingungen bis 35.",
    duration: "Kein starres Standardprogramm. Die Länge entsteht im Beratungsgespräch.",
    process:
      "Der Plan kommt aus dem Gespräch. Zwei zertifizierte Partnerorganisationen unterstützen in der Bewerbung, bei der Organisation und im Gastland. Namen stehen hier nicht.",
    daily: "Bezahlte Arbeit vor Ort, Englisch als Umgangssprache und die Freiheit, verschiedene Arbeitsbereiche kennenzulernen.",
    care: "Die Partner unterstützen auch im Gastland. Die Beratung in Dresden oder online läuft ohne Entscheidungsdruck.",
  },
  freiwilligenarbeit: {
    audience: "Für Schüler, Abiturientinnen und Abiturienten und ihre Eltern.",
    duration: "Ab etwa zwei Wochen.",
    process:
      "bildungsdoc begleitet von der ersten Orientierung über die Wahl sicherer Auslandszeiten bis zum Aufbau der Kompetenzen. Keine vorgefertigten Katalogprojekte. Stärken, Interessen und Zukunftsziele stehen im Mittelpunkt.",
    daily:
      "Engagement in sozialen, ökologischen oder bildungsbezogenen Projekten, in internationalen Teams. Einsatzfelder reichen vom Unterrichten an Dorfschulen über Wildtier-Schutz bis zum Meeresschutz.",
    care: "Für Eltern werden Notfallmanagement, Versicherung, Unterkünfte und Ansprechpartner vor Ort im Detail besprochen.",
  },
  "sprachreisen-erwachsene": {
    audience: "Für Erwachsene, auch 16+, 30+ und 50+.",
    duration: "Eine Katalogdauer steht auf der Seite nicht. Die Reise richtet sich nach dem Ziel aus der Beratung.",
    process:
      "Mehr als Sprachunterricht: Abstand vom Alltag, Kultur, Selbstvertrauen und eine Sprache, die im Beruf trägt.",
    daily:
      "Sprechhemmungen abbauen und spontan reagieren. Dazu internationale Freundschaften und neue Kulturen. Die Reise trainiert Eigeninitiative, Selbstständigkeit, Anpassungsfähigkeit und Kommunikationsstärke.",
    care: "Eine Betreuung wie beim Schüleraustausch beschreibt diese Seite nicht. Die Beratung läuft in Dresden oder online.",
  },
  auslandspraktikum: {
    audience: "Für junge Menschen, die Fachpraxis und Sprache verbinden wollen.",
    duration: "Ab etwa zwei Wochen, auch kombiniert mit Sprachkurs oder Intelligentem Work & Travel.",
    process:
      "bildungsdoc berät zum persönlichen Weg. Gefragte Felder auf der Seite: Marketing, PR und digitale Medien; Hotel, Tourismus und Events; Vertrieb und International Business; Umwelt, Nachhaltigkeit und NGO-Projekte.",
    daily: "Arbeiten im Ausland, Fachvokabular, Selbstbewusstsein und ein Netzwerk. Unter anderem in Europa, USA, Kanada und Ozeanien.",
    care: "Eine Mentorin wie beim Schüleraustausch beschreibt die Praktikumsseite nicht. Die Beratung wählt den Weg, Namen der Veranstalter stehen hier nicht.",
  },
  "studium-oder-ausbildung": {
    audience: "Für Abiturientinnen und Abiturienten vor der Entscheidung.",
    duration: "Das ist Orientierung, kein Aufenthalt mit eigener Katalogdauer. Ein Auslandsjahr kann die Entscheidung vorbereiten.",
    process:
      "Die Frage ist, welcher Weg die Persönlichkeit entwickelt. bildungsdoc berät auch nach einem Abbruch von Schule, Ausbildung oder Studium.",
    daily:
      "Studium bedeutet auf der Seite Theorie und Analyse. Eine Ausbildung bedeutet Praxis ab dem ersten Tag. Ein reiner Bachelor ohne Praxis reicht dort selten.",
    care: "Entschieden wird zu Hause, ohne Zeitdruck, nach der Beratung in Dresden oder online.",
  },
  arbeitswelt: {
    audience: "Für Familien, die den Aufenthalt als Vorbereitung auf Beruf und Studium verstehen.",
    duration: "Die Dauer ist die des gewählten Programms.",
    process:
      "Ein Elternabend in Dresden behandelt, wie Kinder auf die Arbeitswelt vorbereitet werden. Die Beratung übersetzt das in ein konkretes Programm.",
    daily:
      "Zukunftskompetenzen entstehen im Alltag im Ausland: interkulturelle Kompetenz, Selbstständigkeit, Resilienz und Sprachsicherheit.",
    care: "Die Beratung dazu ist in Dresden oder online.",
  },
  auslandsfoerderung: {
    audience:
      "Für Familien, die Schüleraustausch, Sprachreise, Praktikum, Work & Travel oder ein Auslandsstudium finanzieren.",
    duration:
      "Für den Schüleraustausch nennt die Förderseite mindestens ein Schulhalbjahr: G8 nach der 9. und 10. Klasse, G9 nach der 10. und 11., Ober- und Realschule nach der 10.",
    process:
      "bildungsdoc sortiert staatliche Förderungen, Stipendien und Zuschüsse. Genannt sind Schüler-AuslandsBAföG, AuslandsBAföG fürs Studium, Erasmus+, das Europäische Solidaritätskorps, DAAD, Begabtenförderungswerke und Fulbright. Summen stehen hier nicht.",
    daily: "Der Alltag bleibt der des gewählten Programms.",
    care: "Schüler-AuslandsBAföG ist ein Zuschuss und muss nicht zurückgezahlt werden. Die Beratung zur Beantragung läuft in Dresden oder online.",
  },
};
