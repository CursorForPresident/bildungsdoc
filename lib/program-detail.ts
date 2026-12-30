export type ProgramPhase = { when: string; title: string; text: string };

export type ProgramDetail = {
  audience: string;
  duration: string;
  process: string;
  daily: string;
  care: string;
  lead: string;
  highlights: string[];
  requirements: { label: string; text: string }[];
  phases: ProgramPhase[];
};

export const programDetails: Record<string, ProgramDetail> = {
  schuelersprachreisen: {
    lead: "Eine Schülersprachreise trainiert Englisch im Alltag und gleichzeitig Selbstständigkeit, Mut und den Umgang mit Unsicherheit. Eltern sehen das als Schritt in Persönlichkeit und Zukunftschancen, nicht als reinen Kurs.",
    highlights: [
      "Nach zwei bis drei Wochen fällt die Angst, Englisch zu sprechen, weil gesprochen werden muss.",
      "Vormittags vier Stunden praxisnaher Unterricht mit Fokus auf echte Kommunikation und Umschreiben fehlender Wörter.",
      "Englisch den ganzen Tag: im Unterricht, in der Unterkunft und im internationalen Alltag.",
      "Internationale Freundschaften entstehen oft schon am ersten Tag.",
      "Je nach Alter Unterbringung in einer ausgewählten Gastfamilie oder einer anderen betreuten Form.",
    ],
    requirements: [
      { label: "Alter", text: "11 bis 20 Jahre." },
      { label: "Schulzeit", text: "Die Reise liegt während der Schulzeit. Freistellung und Zeitraum absprechen." },
      { label: "Sprache", text: "Kein fester Notenschnitt. Der Kurs setzt auf Sprechen und Alltagskommunikation." },
      { label: "Persönlichkeit", text: "Bereitschaft, die Sprache auch außerhalb des Unterrichts zu benutzen." },
      { label: "Kosten", text: "Die Kosten hängen von Ziel, Dauer und Unterkunft ab. Eine transparente Kalkulation gibt es im Erstgespräch." },
      { label: "Sicherheit", text: "Betreuung, Unterkunft und Notfallwege werden vor der Abreise in der Beratung geklärt." },
    ],
    phases: [
      {
        when: "Erstgespräch",
        title: "Alter, Sprache, Zeitraum",
        text: "In Dresden oder online werden Zielsprache, Dauer und passende Unterkunft sortiert.",
      },
      {
        when: "Vorbereitung",
        title: "Kurs und Unterkunft",
        text: "Unterrichtsform und Unterbringung werden über geprüfte Partner festgelegt, oft mit Gastfamilie.",
      },
      {
        when: "Vor Ort",
        title: "Vormittag Unterricht, Rest Alltag",
        text: "Vier Stunden praxisnaher Kurs. Danach Sprache im internationalen Leben, nicht nur im Klassenzimmer.",
      },
      {
        when: "Rückkehr",
        title: "Mehr Mut zum Sprechen",
        text: "Viele merken nach zwei bis drei Wochen: Allein im Ausland klarzukommen nimmt eine große Hemmschwelle.",
      },
    ],
    audience: "Für Schülerinnen und Schüler von 11 bis 20 Jahren.",
    duration: "Kompakte Aufenthalte. Nach zwei bis drei Wochen beschreibt die Beratung oft den ersten spürbaren Fortschritt beim Sprechen.",
    process: "Beratung, Kurswahl, Unterkunft, Aufenthalt mit Unterricht und Alltag.",
    daily:
      "Englisch den ganzen Tag: im Kurs, bei Mahlzeiten, mit internationalen Kontakten. Umschreiben statt stocken, wenn Wörter fehlen.",
    care: "Unterkunft und Betreuung richten sich nach dem Alter. Die Beratung läuft in Dresden oder online.",
  },
  schueleraustausch: {
    lead: "Ein Schuljahr oder kürzerer Aufenthalt an einer High School im Ausland. Für Schüler stehen Abenteuer, Freundschaften und fließendes Sprechen im Vordergrund. Für Eltern Sicherheit, geprüfte Gastfamilien und die Fortsetzung der Schule zu Hause.",
    highlights: [
      "Selbstständigkeit, Mut, Kommunikation und Problemlösung abseits des gewohnten Umfelds.",
      "High School und Gastfamilie als Alltag, nicht als Urlaub.",
      "Für Gymnasiasten Freistellung nur ohne Versetzungsgefährdung vor der Abreise.",
      "Anerkennung und Dauer mit Schulleitung oder Oberstufenberatung vor der Bewerbung klären.",
      "USA Classic ist der empfohlene Weg, solange die Schule noch läuft.",
    ],
    requirements: [
      { label: "Alter", text: "15 bis 17 Jahre an Gymnasium, Realschule, Oberschule oder Fachoberschule." },
      {
        label: "Zeitpunkt",
        text: "G8 nach der 9. und 10. Klasse. G9 nach der 10. und 11. Ober- und Realschule nach der 10.",
      },
      {
        label: "Sprache",
        text: "Englisch oder Französisch mindestens drei Jahre Unterricht. Südamerika: Grundlagen Spanisch oder Portugiesisch.",
      },
      {
        label: "Gesundheit und Noten",
        text: "Solide Gesundheit. Bei den Noten zählen Ausdauer und Lernwille, kein Einserschnitt.",
      },
      { label: "Persönlichkeit", text: "Offenheit, Toleranz und Neugier auf eine neue Kultur." },
    ],
    phases: [
      {
        when: "Vor der Bewerbung",
        title: "Schule einbeziehen",
        text: "Früh mit Schulleitung oder Oberstufenberatung sprechen. Im Gespräch kommen 1, 3, 5 oder 10 Monate vor.",
      },
      {
        when: "Beratung",
        title: "Dauer und Weg",
        text: "In Dresden oder online werden Programm, Dauer und Finanzierungssituation sortiert. Entschieden wird zu Hause.",
      },
      {
        when: "Vorbereitung",
        title: "Gastfamilie und Schule",
        text: "Platzierung über geprüfte Partner. Familie und High School folgen dem gewählten Weg.",
      },
      {
        when: "Vor Ort",
        title: "High School und Alltag",
        text: "Unterricht, Gastfamilie und Betreuung im Gastland. Mentorin und Erreichbarkeit stehen für Eltern im Vordergrund.",
      },
    ],
    audience: "15 bis 17 Jahre an einer weiterführenden Schule.",
    duration: "1, 3, 5 oder 10 Monate im Schulgespräch. Kürzere Aufenthalte lassen sich eher anerkennen oder in die Ferien legen.",
    process: "Schule, Beratung, Platzierung, Aufenthalt.",
    daily:
      "High School, internationale Freundschaften und Alltag in der Gastfamilie. Fließendes Sprechen entsteht im täglichen Gebrauch.",
    care: "Geprüfte Gastfamilien, Betreuung im Gastland und Ansprechpersonen. Förderung wird im Termin sortiert, Beträge stehen hier nicht.",
  },
  kurzprogramme: {
    lead: "Kurze Formate zum Schnuppern: internationale Luft, neue Kulturen und Lust auf längere Aufenthalte. Ideal für Sommerferien, die Zeit zwischen Abitur und Studium oder den ersten Schritt allein.",
    highlights: [
      "Adventure Tours 12 bis 35 Tage, Outdoor und Wildlife.",
      "Colleges 2 bis 12 Monate zur Berufsorientierung.",
      "Freiwilligenarbeit und Auslandspraktika ab zwei Wochen.",
      "Schulaufenthalt 4 bis 8 Wochen als Schnupper-High-School in den Ferien.",
      "Sprachkurse ab einer Woche, Summer Schools und Kombi mit Intelligentem Work & Travel ab etwa einem Monat.",
    ],
    requirements: [
      { label: "Ziel", text: "Erster Schritt allein ins Ausland oder kurze Auszeit." },
      { label: "Zeitfenster", text: "Oft Sommerferien oder die Zeit zwischen Abitur und Studium." },
      { label: "Passung", text: "Format und Dauer folgen Zielen und Stärken, nicht einem Standardpaket." },
      {
        label: "Sicherheit",
        text: "Geprüfte Partner, Notfallkontakte rund um die Uhr, Gastfamilie oder Wohnheim nach Qualitätsstandards.",
      },
      { label: "Versicherung", text: "Auslandsschutz und Haftpflicht werden über Spezialanbieter in der Beratung eingeordnet." },
    ],
    phases: [
      {
        when: "1–4 Wochen",
        title: "Sprachkurs und Summer School",
        text: "Intensive Kurse und kompakte Freiwilligenprojekte in den Ferien.",
      },
      {
        when: "2–8 Wochen",
        title: "Tour, Praktikum, Schule",
        text: "Adventure Tours, Praktika, WWOOFing oder Schulaufenthalt auf Zeit.",
      },
      {
        when: "Ab 2 Wochen",
        title: "Freiwilligenprojekt",
        text: "Kurzer Einsatz, wenn Engagement der Einstieg sein soll.",
      },
      {
        when: "Ab 1 Monat",
        title: "Kombination",
        text: "Längere Kurzprogramme lassen sich mit Intelligentem Work & Travel verbinden.",
      },
    ],
    audience: "Für den ersten Schritt allein und für kurze Auszeiten.",
    duration: "Von einer Woche Sprachkurs bis mehrere Monate College. Die Dauer folgt dem Plan.",
    process: "Beratung zur Auswahl, Vorbereitung, Aufenthalt mit Notfallwegen.",
    daily: "Alltag hängt vom Format ab: Kurs, Tour, Praktikum oder Projekt. Der Aufenthalt ist zum Schnuppern da.",
    care: "Geprüfte Partner, geschultes Personal vor Ort, sichere Unterkünfte. Elternfragen zu Notfall und Versicherung gehören ins Gespräch.",
  },
  auslandsjahr: {
    lead: "Zwischen Abitur und Studium oder Ausbildung: 1, 3, 6 oder 12 Monate Orientierung und Praxis. Keine Pause vom Leben, sondern Abstand zum Schulalltag und Klarheit für den nächsten Schritt. Au Pair ist kein Angebot.",
    highlights: [
      "<strong>Deine Möglichkeiten:</strong> Intelligentes Work & Travel, Freiwilligenarbeit, Auslandspraktikum oder Sprachreise – je nachdem, was du für dich herausfinden möchtest.",
      "Flexible Starttermine bei den meisten Programmen. Die Dauer bestimmst du.",
      "Zwei geprüfte Partnerorganisationen für Organisation und Betreuung im Gastland.",
      "Training von Selbstständigkeit, Problemlösung, Resilienz und interkultureller Kommunikation.",
      "<strong>Dein nächster Schritt:</strong> Auch nach deiner Rückkehr bleibt bildungsdoc® dein Ansprechpartner. Denn jetzt geht es darum, deine Auslandserfahrungen für deinen weiteren Lebensweg zu nutzen.",
    ],
    requirements: [
      { label: "Abschluss", text: "Für Abiturientinnen und Abiturienten." },
      { label: "Dauer", text: "1, 3, 6 oder 12 Monate." },
      {
        label: "Weg",
        text: "Work & Travel, Freiwilligenarbeit, Praktikum oder Sprachreise. Der Weg folgt Stärken und Zielen.",
      },
      { label: "Start", text: "Du musst dich nicht nach einem Semester- oder Ausbildungsbeginn richten. Oft bieten Programme flexible Starttermine an." },
      { label: "Haltung", text: "Orientierung und Eigenständigkeit, keine vorgegebene Alltagsstruktur wie Au Pair." },
    ],
    phases: [
      {
        when: "Gespräch",
        title: "Weg wählen",
        text: "In Dresden oder online werden Dauer, Format und Ziele sortiert. Entschieden wird ohne Zeitdruck.",
      },
      {
        when: "Planung",
        title: "Start und Partner",
        text: "Länge und Starttermin entstehen aus dem gewählten Programm. Partner übernehmen Organisation.",
      },
      {
        when: "Vor Ort",
        title: "Praxis und Abstand",
        text: "Alltag im Ausland trainiert Selbstorganisation und den Blick auf eigene Stärken.",
      },
      {
        when: "Danach",
        title: "Anschluss",
        text: "Studium, Ausbildung oder weiterer Weg. bildungsdoc bleibt ansprechbar.",
      },
    ],
    audience: "Für Abiturientinnen und Abiturienten vor dem nächsten Abschnitt.",
    duration: "1, 3, 6 oder 12 Monate.",
    process: "Beratung, Partnerweg, Aufenthalt, Rückkehr.",
    daily:
      "Selbstorganisation in einem neuen Land, Sprache im Alltag, Begegnung mit anderen Lebensmodellen und Arbeitsweisen.",
    care: "Partner vor Ort und Beratung in Dresden oder online. Au Pair gehört nicht zum Angebot.",
  },
  "work-and-travel": {
    lead: "Flexibles Reisen und bezahlte Arbeit nach dem Abitur, verbunden mit Berufsorientierung und Persönlichkeitsentwicklung. Statt eines starren Katalogprogramms entsteht im Gespräch ein individueller Plan.",
    highlights: [
      "Bezahlte Arbeit vor Ort und Wechsel zwischen Arbeitsbereichen.",
      "Englisch als Umgangssprache, nicht als Lehrbuchübung.",
      "Vorbereitung auf Selbstständigkeit und den Arbeitsmarkt von morgen.",
      "Zwei zertifizierte Partner unterstützen in Bewerbung, Organisation und im Gastland.",
      "Auch nach der Rückkehr bleibt die Beratung ansprechbar.",
    ],
    requirements: [
      { label: "Abschluss", text: "Für Abiturientinnen und Abiturienten." },
      {
        label: "Alter Visum",
        text: "Working-Holiday für deutsche Staatsbürger in den meisten Ländern 18 bis 30. Kanada und Australien unter Bedingungen bis 35.",
      },
      { label: "Sprache", text: "Englisch als Alltagssprache vor Ort." },
      { label: "Haltung", text: "Bereitschaft, verschiedene Jobs und Orte kennenzulernen." },
      { label: "Länge", text: "Kein Standardprogramm. Die Dauer entsteht im Beratungsgespräch." },
    ],
    phases: [
      {
        when: "Gespräch",
        title: "Individueller Plan",
        text: "Stärken, Ziele, Länderrahmen und Dauer werden in Dresden oder online sortiert.",
      },
      {
        when: "Vorbereitung",
        title: "Bewerbung und Organisation",
        text: "Die Partner begleiten Unterlagen, Bewerbung und organisatorische Schritte.",
      },
      {
        when: "Vor Ort",
        title: "Arbeit und Reise",
        text: "Bezahlte Tätigkeiten, Sprachpraxis und Wechsel zwischen Arbeitsbereichen.",
      },
      {
        when: "Begleitung",
        title: "Partner im Gastland",
        text: "Ansprechpersonen vor Ort bleiben erreichbar. Die Beratung läuft ohne Entscheidungsdruck.",
      },
    ],
    audience: "Abiturientinnen und Abiturienten mit Working-Holiday-Rahmen.",
    duration: "Individuell. Die Länge entsteht im Gespräch.",
    process: "Plan, Vorbereitung mit Partnern, Arbeit und Reise, Begleitung vor Ort.",
    daily:
      "Job und Alltag in der Fremdsprache, eigene Entscheidungen ohne das gewohnte Sicherheitsnetz, Orientierung für Studium oder Ausbildung.",
    care: "Partner im Gastland und persönliche Begleitung für junge Erwachsene und Eltern in Dresden oder online.",
  },
  freiwilligenarbeit: {
    lead: "Engagement in sozialen, ökologischen oder bildungsbezogenen Projekten. Keine vorgefertigten Katalogprojekte: Stärken, Interessen und Zukunftsziele bestimmen den Einsatz.",
    highlights: [
      "Eigenverantwortung, interkulturelle Kompetenz und Problemlösung im Projektalltag.",
      "Einsatzfelder vom Unterricht an Dorfschulen über Wildtier-Schutz bis zum Meeresschutz.",
      "Internationale Teams und Verantwortung für konkrete Aufgaben.",
      "Für Eltern: Notfallmanagement, Versicherung, Unterkunft und Ansprechpartner vor Ort.",
      "Baustein für Lebenslauf und Orientierung nach Schule oder Abitur.",
    ],
    requirements: [
      { label: "Für wen", text: "Schülerinnen und Schüler sowie Abiturientinnen und Abiturienten und ihre Eltern." },
      { label: "Dauer", text: "Ab etwa zwei Wochen." },
      { label: "Passung", text: "Projekt folgt Talenten und Zielen, nicht nur dem Reiseziel." },
      { label: "Sicherheit", text: "Notfallwege, Versicherung und Unterkunft werden vor der Abreise besprochen." },
      { label: "Haltung", text: "Bereitschaft, Verantwortung in einem internationalen Team zu übernehmen." },
    ],
    phases: [
      {
        when: "Orientierung",
        title: "Stärken und Zeitraum",
        text: "Erstgespräch zu Interessen, Stärken und dem möglichen Einsatzfenster.",
      },
      {
        when: "Auswahl",
        title: "Projekt filtern",
        text: "Angebote werden zur Person gefiltert. Kein fertiges Katalogpaket von der Stange.",
      },
      {
        when: "Vorbereitung",
        title: "Sicherheit klären",
        text: "Notfall, Versicherung, Unterkunft und Ansprechpartner vor Ort werden durchgesprochen.",
      },
      {
        when: "Vor Ort",
        title: "Einsatz im Team",
        text: "Arbeit im Projekt, Alltag in einer anderen Kultur, wachsende Selbstständigkeit.",
      },
    ],
    audience: "Schüler, Abiturientinnen und Abiturienten und Eltern.",
    duration: "Ab etwa zwei Wochen.",
    process: "Orientierung, Projektwahl, Sicherheitsklärung, Einsatz.",
    daily:
      "Projektarbeit in internationalen Teams, Verantwortung für konkrete Aufgaben, Alltag in einer anderen Kultur.",
    care: "Transparenz für Eltern zu Notfall, Versicherung, Unterkunft und Ansprechpartnern. Beratung in Dresden oder online.",
  },
  "sprachreisen-erwachsene": {
    lead: "Mehr als Sprachunterricht: Abstand vom Alltag, Kultur, Selbstvertrauen und eine Sprache, die im Beruf trägt. Englisch ist in vielen Unternehmen bereits Arbeitssprache.",
    highlights: [
      "Sprechhemmungen abbauen und spontan reagieren.",
      "Internationale Freundschaften, neue Kulturen, persönliches Wachsen.",
      "Kommunikation, die KI nicht ersetzt: Vertrauen, Verhandlung, persönliche Gespräche.",
      "Training von Eigeninitiative, Selbstständigkeit, Anpassungsfähigkeit und Kommunikationsstärke.",
      "Formate für 16+, 30+ und 50+.",
    ],
    requirements: [
      { label: "Alter", text: "Erwachsene, auch in Gruppen 16+, 30+ und 50+." },
      { label: "Ziel", text: "Sprache für Beruf oder Alltag. Dauer folgt dem Ziel." },
      { label: "Fokus", text: "Sprechen und Reaktion im Alltag, nicht nur Grammatik." },
      { label: "Rahmen", text: "Beratung in Dresden oder online. Keine Schüler-Mentorin wie beim Austausch." },
      { label: "Haltung", text: "Eigeninitiative für Kontakte und den Alltag am Kursort." },
    ],
    phases: [
      {
        when: "Gespräch",
        title: "Sprache und Dauer",
        text: "Zielsprache, Zeitraum und Rahmen werden in der Beratung festgelegt.",
      },
      {
        when: "Kurs",
        title: "Sprechen üben",
        text: "Schwerpunkt auf spontaner Kommunikation und Abbau von Sprechhemmungen.",
      },
      {
        when: "Alltag",
        title: "Kultur und Kontakte",
        text: "Umgebung, Menschen und Alltagssituationen gehören zum Lernen.",
      },
      {
        when: "Danach",
        title: "Beruf und Alltag",
        text: "Sichereres Auftreten in Meetings, Small Talk und internationalen Situationen.",
      },
    ],
    audience: "Erwachsene, auch 16+, 30+ und 50+.",
    duration: "Richtet sich nach dem Ziel aus der Beratung.",
    process: "Beratung, Kurs, Alltag vor Ort, Transfer in Beruf und Alltag.",
    daily:
      "Unterricht plus spontane Situationen: Small Talk, Orientierung, Austausch mit Teilnehmenden aus anderen Ländern.",
    care: "Keine Schülerbetreuung wie beim Austausch. Die Beratung begleitet Auswahl und Vorbereitung.",
  },
  auslandspraktikum: {
    lead: "Berufserfahrung im internationalen Umfeld: Fachpraxis, Sprache und persönliche Entwicklung. Unternehmen nehmen Auslandserfahrung und Sprachkenntnisse in Anforderungsprofile auf.",
    highlights: [
      "Belastbarkeit, Eigeninitiative, Anpassungsfähigkeit, interkulturelle Kompetenz, Selbstständigkeit.",
      "Fachvokabular und Englisch in der Praxis.",
      "Felder: Marketing und digitale Medien, Hotel und Events, Vertrieb und International Business, Umwelt und NGO.",
      "Regionen unter anderem Europa, USA, Kanada und Ozeanien.",
      "Kombinierbar mit Sprachkurs oder Intelligentem Work & Travel.",
    ],
    requirements: [
      { label: "Profil", text: "Für junge Menschen, die Fachpraxis und Sprache verbinden wollen." },
      { label: "Dauer", text: "Ab etwa zwei Wochen." },
      {
        label: "Feld",
        text: "Interesse an einem der genannten Tätigkeitsfelder oder einem nahen Schwerpunkt.",
      },
      { label: "Haltung", text: "Bereitschaft, in einem anderen Arbeitsumfeld anzufangen." },
      { label: "Optional", text: "Kombination mit Sprachkurs oder Work & Travel möglich." },
    ],
    phases: [
      {
        when: "Gespräch",
        title: "Feld und Region",
        text: "Interesse, Dauer und mögliche Regionen werden in Dresden oder online sortiert.",
      },
      {
        when: "Vorbereitung",
        title: "Platz und Rahmen",
        text: "Der Praktikumsplatz folgt dem persönlichen Weg, nicht einem Standardpaket.",
      },
      {
        when: "Vor Ort",
        title: "Arbeit im Team",
        text: "Fachaufgaben, Teamarbeit und Alltag in einem internationalen Umfeld.",
      },
      {
        when: "Optional",
        title: "Verlängern",
        text: "Sprachkurs oder Work & Travel können den Aufenthalt erweitern.",
      },
    ],
    audience: "Junge Menschen, die Praxis und Sprache verbinden wollen.",
    duration: "Ab etwa zwei Wochen, auch als Kombi.",
    process: "Beratung, Platzierung, Praktikum, optionaler Anschluss.",
    daily:
      "Arbeit im internationalen Umfeld, Fachvokabular, Selbstorganisation und neue Kontakte.",
    care: "Begleitung über die Beratung und die Partnerorganisation. Keine Schüler-Mentorin wie beim Austausch.",
  },
  "studium-oder-ausbildung": {
    lead: "Die Frage ist nicht nur Studium oder Ausbildung, sondern welcher Weg zur Person passt. Ein Auslandsjahr kann die Entscheidung vorbereiten. Beratung gibt es auch nach einem Abbruch.",
    highlights: [
      "Studium dort, wo Spezialisierung zählt: unter anderem Medizin, Ingenieurwesen, Psychologie, Data Science, KI, erneuerbare Energien.",
      "Ausbildung dort, wo Praxis ab dem ersten Tag zählt: Handwerk 4.0, Technik, IT-Anwendung, digitale Prozesse, Gesundheit, Projektmanagement.",
      "Ein reiner Bachelor ohne Praxis reicht oft nicht. Praxis und Persönlichkeit zählen mit.",
      "Viele entscheiden unter Erwartungsdruck. Die Beratung sortiert ohne Zeitdruck.",
      "Nach Abbruch von Schule, Ausbildung oder Studium bleibt bildungsdoc ansprechbar.",
    ],
    requirements: [
      { label: "Zeitpunkt", text: "Vor der Entscheidung nach dem Abitur, auch nach einem Abbruch." },
      { label: "Frage", text: "Welcher Weg zur Person passt, nicht nur welches Label." },
      { label: "Studium", text: "Theorie und Analyse, wo Spezialisierung gefragt ist." },
      { label: "Ausbildung", text: "Praxis ab dem ersten Tag und frühe Verantwortung." },
      { label: "Optional", text: "Ein Auslandsjahr 1, 3, 6 oder 12 Monate zur Orientierung." },
    ],
    phases: [
      {
        when: "Gespräch",
        title: "Lage klären",
        text: "Interessen, Druck und bisherige Schritte werden in Dresden oder online sortiert.",
      },
      {
        when: "Optionen",
        title: "Wege vergleichen",
        text: "Studium, Ausbildung oder Auslandsjahr als Vorbereitung der Entscheidung.",
      },
      {
        when: "Optional",
        title: "Auslandsjahr",
        text: "Abstand und Praxis, bevor der nächste Abschnitt beginnt.",
      },
      {
        when: "Entscheidung",
        title: "Zu Hause",
        text: "Entschieden wird ohne Zeitdruck, nach dem Gespräch.",
      },
    ],
    audience: "Abiturientinnen und Abiturienten vor der Entscheidung.",
    duration: "Orientierung ohne eigene Katalogdauer. Ein Auslandsjahr kann dazwischenliegen.",
    process: "Gespräch, Sortieren der Wege, optional Auslandsjahr, Entscheidung zu Hause.",
    daily:
      "Studium: Theorie und Analyse. Ausbildung: Praxis ab dem ersten Tag. Beides braucht eine klare persönliche Passung.",
    care: "Persönliche Beratung in Dresden oder online, auch nach Abbruch.",
  },
  arbeitswelt: {
    lead: "Gute Noten und Fachwissen bleiben wichtig. Allein reichen sie oft nicht. Unternehmen suchen Menschen, die kommunizieren, Verantwortung übernehmen und mit unterschiedlichen Herkünften arbeiten.",
    highlights: [
      "Zukunftskompetenzen entstehen im Alltag im Ausland, nicht als Kursmodul.",
      "Interkulturelle Kompetenz, Selbstständigkeit, Resilienz und Sprachsicherheit.",
      "Der Aufenthalt ist Training für Beruf und Studium, keine Pause vom Leben.",
      "Ein Elternabend in Dresden behandelt die Vorbereitung auf diese Arbeitswelt.",
      "Die Beratung übersetzt das in ein konkretes Programm.",
    ],
    requirements: [
      { label: "Für wen", text: "Familien, die den Aufenthalt als Vorbereitung auf Beruf und Studium verstehen." },
      { label: "Programm", text: "Die Dauer folgt dem Programm, das in der Beratung gewählt wird." },
      {
        label: "Fokus",
        text: "Kompetenzen im Alltag: Kommunikation, Verantwortung, Zusammenarbeit.",
      },
      { label: "Elternabend", text: "In Dresden zur Einordnung von Aufenthalt und Arbeitswelt." },
      { label: "Haltung", text: "Aufenthalt als Übung, nicht als Urlaub vom Leben." },
    ],
    phases: [
      {
        when: "Elternabend",
        title: "Einordnung",
        text: "Wie ein Auslandsaufenthalt auf Beruf und Studium vorbereitet.",
      },
      {
        when: "Beratung",
        title: "Programm wählen",
        text: "Das Gespräch übersetzt die Einordnung in ein konkretes Format.",
      },
      {
        when: "Aufenthalt",
        title: "Alltag trainieren",
        text: "Die Kompetenzen entstehen vor Ort im echten Alltag.",
      },
      {
        when: "Danach",
        title: "Anschluss",
        text: "Schule, Studium oder Ausbildung knüpfen an das Programm an.",
      },
    ],
    audience: "Familien mit Blick auf Beruf und Studium.",
    duration: "Dauer des gewählten Programms.",
    process: "Elternabend, Beratung, Aufenthalt, Anschluss.",
    daily:
      "Kommunikation, Verantwortung und Zusammenarbeit im Alltag im Ausland.",
    care: "Beratung in Dresden oder online, Einordnung für Eltern und Jugendliche.",
  },
  auslandsfoerderung: {
    lead: "Ein Aufenthalt muss keine Frage des Geldbeutels sein. Die Beratung sortiert staatliche Förderungen, Stipendien und Zuschüsse zum gewählten Programm. Beträge stehen auf dieser Seite nicht.",
    highlights: [
      "Schüler-AuslandsBAföG ist ein Zuschuss und muss nicht zurückgezahlt werden.",
      "Weitere Wege: AuslandsBAföG fürs Studium, Erasmus+, Europäisches Solidaritätskorps, DAAD, Begabtenförderungswerke, Fulbright.",
      "Für den Schüleraustausch mindestens ein Schulhalbjahr in den genannten Klassenstufen.",
      "Zuständigkeit und Fristen hängen vom Zielland und Programm ab.",
      "Antrag und Unterlagen werden in Dresden oder online sortiert.",
    ],
    requirements: [
      {
        label: "Programm",
        text: "Schüleraustausch, Sprachreise, Praktikum, Work & Travel oder Auslandsstudium.",
      },
      {
        label: "Schüleraustausch",
        text: "Mindestens ein Schulhalbjahr. G8 nach 9. und 10., G9 nach 10. und 11., Ober- und Realschule nach der 10.",
      },
      {
        label: "Wege",
        text: "Staatliche Förderung, Stipendien und Zuschüsse je nach Programm und Situation.",
      },
      { label: "Antrag", text: "Fristen und Zuständigkeit hängen vom Zielland ab." },
      { label: "Beratung", text: "Ob und wie ein Weg passt, wird persönlich sortiert. Beträge stehen hier nicht." },
    ],
    phases: [
      {
        when: "Gespräch",
        title: "Programm zuerst",
        text: "Zuerst steht das Programm, danach die passenden Förderwege.",
      },
      {
        when: "Sortieren",
        title: "Wege einordnen",
        text: "Staatliche Förderung, Stipendien und Zuschüsse ohne Beträge auf der Seite.",
      },
      {
        when: "Antrag",
        title: "Unterlagen und Fristen",
        text: "Zuständigkeit und Zeitplan werden in Dresden oder online geklärt.",
      },
      {
        when: "Aufenthalt",
        title: "Alltag des Programms",
        text: "Der Alltag bleibt der des gewählten Aufenthalts.",
      },
    ],
    audience: "Familien, die einen Aufenthalt finanzieren.",
    duration: "Hängt vom Programm ab. Schüleraustausch: mindestens ein Schulhalbjahr.",
    process: "Programm, Förderwege, Antrag, Aufenthalt.",
    daily: "Der Alltag bleibt der des gewählten Programms.",
    care: "Beratung zur Beantragung in Dresden oder online. Schüler-AuslandsBAföG ist Zuschuss.",
  },
};
