export type FaqBlockId =
  | "sicherheit"
  | "gastfamilie"
  | "schule"
  | "kosten"
  | "heimweh"
  | "organisation"
  | "betreuung"
  | "kontakt"
  | "freizeit"
  | "rueckkehr";

export const faqBlocks: { id: FaqBlockId; label: string }[] = [
  { id: "sicherheit", label: "Sicherheit" },
  { id: "gastfamilie", label: "Gastfamilie" },
  { id: "schule", label: "Schule" },
  { id: "kosten", label: "Kosten" },
  { id: "heimweh", label: "Heimweh" },
  { id: "organisation", label: "Organisation" },
  { id: "betreuung", label: "Betreuung" },
  { id: "kontakt", label: "Kontakt" },
  { id: "freizeit", label: "Freizeit" },
  { id: "rueckkehr", label: "Rückkehr" },
];

export type FaqItem = {
  n: number;
  block: FaqBlockId;
  question: string;
  answer: string;
  praxis: string;
};

const talk = "Die Details klärt der Termin am konkreten Programm.";

const row = (n: number, block: FaqBlockId, question: string, answer: string, praxis: string): FaqItem => ({
  n,
  block,
  question,
  answer,
  praxis,
});

export const faqs: FaqItem[] = [
  row(1, "sicherheit", "Wie sicher ist das Land, in das mein Kind reisen möchte?", "Eine Sicherheitsnote für jedes Land veröffentlicht die Seite nicht. Die Beratung sortiert das Ziel mit euch und sagt, welche Betreuung vor Ort beschrieben ist.", "Bringt die konkrete Sorge mit, statt sie aus Schlagzeilen abzuleiten."),
  row(2, "sicherheit", "Wie gut ist mein Kind vor Ort aufgehoben?", "Für den Schüleraustausch sind geprüfte Gastfamilien, eine Mentorin und eine Hotline rund um die Uhr beschrieben. Ein Zusatzversprechen darüber hinaus steht nicht auf der Seite.", "Fragt im Termin, welches Programm ihr meint, denn die Betreuung hängt davon ab."),
  row(3, "sicherheit", "Wer ist im Notfall für mein Kind verantwortlich?", "Die Seite nennt die Mentorin als erste Ansprechperson und die Hotline der Partnerorganisation sowie der Betreuung in Deutschland. Eine eigene Notfallkette mit Namen gibt sie nicht her.", talk),
  row(4, "sicherheit", "Gibt es eine feste Ansprechperson vor Ort?", "Ja, beim Schüleraustausch ist die Mentorin die feste Ansprechperson. Am Flughafen sind Gastfamilie und Mentorin beschrieben.", "Ob das auch für ein kürzeres Format gilt, klärt der Termin am konkreten Programm."),
  row(5, "sicherheit", "Was passiert, wenn mein Kind krank wird?", "Einen Ablauf für Krankheit veröffentlicht die Seite nicht. Beschrieben sind Mentorin, Hotline und ein Kranken-, Unfall- und Haftpflichtschutz beim Austausch.", talk),
  row(6, "sicherheit", "Wie funktioniert die medizinische Versorgung im Gastland?", "Wie Arztbesuche im Gastland ablaufen, steht nicht als Prozess auf der Seite. Genannt ist der Kranken-, Unfall- und Haftpflichtschutz beim Schüleraustausch.", "Die Versorgung des konkreten Ziels gehört ins Gespräch."),
  row(7, "sicherheit", "Welche Versicherungen benötigt mein Kind?", "Für den Schüleraustausch sind Kranken-, Unfall- und Haftpflichtschutz genannt. Eine eigene Versicherungsliste für jedes Programm gibt die Seite nicht her.", "Was darüber hinaus nötig ist, sortiert der Termin."),
  row(8, "sicherheit", "Was passiert, wenn mein Kind einen Unfall hat?", "Einen Unfallablauf veröffentlicht die Seite nicht. Genannt sind Mentorin, Hotline und der Unfallschutz beim Austausch.", talk),
  row(9, "sicherheit", "Wie werden wir informiert, wenn etwas passiert?", "Einen festen Informationsweg an die Eltern beschreibt die Seite nicht. Die Hotline und die Betreuung in Deutschland sind die genannten Kanäle.", "Wie ihr im Ernstfall erreicht werdet, klärt der Termin."),
  row(10, "sicherheit", "Was passiert, wenn mein Kind sich vor Ort nicht mehr sicher fühlt?", "Dann ist die Mentorin die erste Ansprechperson, danach die Hotline. Einen weiteren Sicherheitsablauf erfindet die Seite nicht.", "Schildert das Gefühl im Termin, damit die Beratung den Weg am Programm ordnet."),
  row(11, "gastfamilie", "Wie wird die passende Gastfamilie ausgewählt?", "Familien kommen über Schulen, Vereine oder Gemeinden und werden geprüft. Mit gültigem Vertrag gibt es eine Gastfamilie, der Zeitpunkt steht nicht fest.", "Einen Wunsch könnt ihr nennen, ein Anspruch ist das nicht."),
  row(12, "gastfamilie", "Werden Gastfamilien vorher überprüft?", "Ja. Geprüft werden unter anderem Bonität, Toleranz, Führungszeugnis der Volljährigen, ein Gespräch, die Wohnung und die Zeit.", "Im ersten Jahr gibt es Überprüfungen, danach Feedback der Schülerinnen und Schüler."),
  row(13, "gastfamilie", "Wie viele andere Austauschschüler leben möglicherweise in der Gastfamilie?", "Eine Zahl dazu veröffentlicht die Seite nicht. Beschrieben sind verschiedene Familienformen, ohne eine Belegung zuzusagen.", talk),
  row(14, "gastfamilie", "Was passiert, wenn mein Kind sich mit der Gastfamilie nicht versteht?", "Zuerst das Gespräch, die Mentorin vermittelt. Am Anfang liegt es nicht immer an der Familie.", "Den Einzelfall klärt der Termin, ohne einen festen Wechselablauf."),
  row(15, "gastfamilie", "Kann mein Kind die Gastfamilie wechseln?", "Ein Wechsel ist beschrieben, aber als letzte Option nach Gespräch und Mentorin. Fristen oder einen Antragsablauf gibt die Seite nicht her.", "Abbruch und Wechsel sind nicht dasselbe und gehören getrennt ins Gespräch."),
  row(16, "gastfamilie", "Wie viel Privatsphäre hat mein Kind in der Gastfamilie?", "Ein eigenes Zimmer oder eine feste Regel zur Privatsphäre steht nicht auf der Seite. Geprüft werden Wohnung und Zeit der Familie.", "Was ihr euch darunter vorstellt, sagt ihr im Termin."),
  row(17, "gastfamilie", "Muss mein Kind im Haushalt mithelfen?", "Eine Haushaltspflicht veröffentlicht die Seite nicht. Die Familie nimmt ohne Bezahlung auf, Schulgebühren verlangt dieses Modell nicht.", "Alltagsregeln der einzelnen Familie klärt der Termin, nicht eine allgemeine Liste."),
  row(18, "gastfamilie", "Wie wird sichergestellt, dass mein Kind gut behandelt wird?", "Durch die Prüfung vorab, die Mentorin, monatliche Sprechtage oder Treffen und das Feedback der Schülerinnen und Schüler. Eine Garantie für jede Familie spricht die Seite nicht aus.", "Konkrete Sorgen bringt ihr in den Termin mit."),
  row(19, "gastfamilie", "Gibt es vor der Abreise Kontakt zur Gastfamilie?", "Ob und wann der Kontakt vor der Abreise beginnt, steht nicht fest. Mit gültigem Vertrag gibt es eine Familie, der Zeitpunkt ist nicht veröffentlicht.", talk),
  row(20, "gastfamilie", "Was passiert, wenn die Gastfamilie kurzfristig absagt?", "Einen Ablauf für eine Absage veröffentlicht die Seite nicht. Beschrieben ist: mit gültigem Vertrag gibt es eine Gastfamilie, der Zeitpunkt kann offen sein.", "Den Einzelfall klärt der Termin mit dem Veranstalter."),
  row(21, "schule", "Wie wird die Schule für mein Kind gefunden?", "USA Classic beschreibt keine freie Schulwahl. Select heißt Wunschschule und damit die Region, sonst gilt die Familie als wichtiger als der Ort.", "Welcher Weg zu eurer Situation passt, sagt der Termin."),
  row(22, "schule", "Wie sieht ein normaler Schulalltag vor Ort aus?", "Den Stundenplan stellt das Kind selbst zusammen, auch mit berufsorientierten und deutschen Fächern. Das konkrete Angebot der Schule steht vorher nicht fest.", "Welche Kurse passen, klärt der Termin, nicht ein Musterplan."),
  row(23, "schule", "Wie kommt mein Kind mit dem Unterricht in der fremden Sprache zurecht?", "Für die USA sind mindestens drei Jahre Englisch genannt, ein Einserschnitt ist nicht verlangt. Wie der Unterricht im Einzelfall anläuft, ist kein veröffentlichter Ablauf.", "Die eigene Einschätzung gehört ins Gespräch."),
  row(24, "schule", "Welche Fächer kann mein Kind wählen?", "Die Seite sagt, das Kind stellt den Stundenplan selbst zusammen, vom Handwerk bis zur Informatik als Beispiele. Das Angebot der konkreten Schule steht vorher nicht fest.", "Die passende Wahl gehört in den Termin und ins Gespräch mit der Schule zu Hause."),
  row(25, "schule", "Werden die Noten meines Kindes in Deutschland anerkannt?", "Das hängt von Bundesland, Schulform und Leistung ab. Eine Notenumrechnung ist nicht veröffentlicht.", "Sprecht vor der Bewerbung mit Schulleitung oder Oberstufenberatung."),
  row(26, "schule", "Kehrt mein Kind in die alte Klasse zurück?", "Eine feste Zusage dazu gibt die Seite nicht. Freistellung gibt es nur ohne Versetzungsgefährdung, kürzere Aufenthalte lassen sich eher anerkennen.", "Das klärt ihr mit der Schule, bevor ihr euch festlegt."),
  row(27, "schule", "Muss mein Kind das Schuljahr wiederholen?", "Das hängt von Land, Schulform und Leistung ab. Manchmal liegt ein Teil des Aufenthalts in den Sommerferien, eine Pflicht zum Wiederholen steht so nicht fest.", "Vor der Bewerbung mit der Schule sprechen, auch bei 1, 3, 5 oder 10 Monaten."),
  row(28, "schule", "Gibt es Unterstützung, wenn mein Kind in der Schule Schwierigkeiten hat?", "Die Mentorin ist die erste Ansprechperson, dazu gibt es monatliche Sprechtage oder Treffen. Einen Nachhilfeablauf veröffentlicht die Seite nicht.", talk),
  row(29, "schule", "Worin unterscheidet sich die Schule vom deutschen Schulsystem?", "Der Stundenplan wird selbst zusammengestellt, das konkrete Fächerangebot steht vorher nicht fest. Einen Systemvergleich als Tabelle gibt die Seite nicht her.", "Die Unterschiede des Ziels ordnet der Termin an eurem Bundesland."),
  row(30, "schule", "Ist der Schulabschluss meines Kindes gefährdet?", "Eine Freistellung gibt es für Gymnasiasten nur ohne Versetzungsgefährdung. Ob der Abschluss berührt ist, hängt von Bundesland, Schulform und Leistung ab.", "Das ist ein Gespräch mit der Schule, bevor die Beratung einen Weg vorschlägt."),
  row(31, "kosten", "Wie viel kostet ein komplettes Auslandsjahr?", "Einen Betrag nennen wir hier nicht. Gezahlt wird an den Veranstalter, bildungsdoc setzt keine zusätzliche Servicegebühr darauf, die Höhe klärt der Termin.", "Bringt die Finanzierung als Thema mit, nicht als fertige Rechnung."),
  row(32, "kosten", "Was ist im Programmpreis enthalten?", "Für USA Classic sind High School und eine Gastfamilie ohne Bezahlung beschrieben, Schulgebühren verlangt dieses Modell nicht. Was ein anderes Programm einschließt, steht nicht als einheitliche Liste.", "Die enthaltenen Leistungen des konkreten Veranstalters klärt der Termin."),
  row(33, "kosten", "Welche zusätzlichen Kosten können entstehen?", "Eine Liste zusätzlicher Posten mit Summen gibt es hier nicht. Taschengeld, Ausflüge und persönliche Einkäufe sind kein veröffentlichter Katalog.", "Was bei euch dazukommen kann, sortiert der Termin."),
  row(34, "kosten", "Gibt es finanzielle Unterstützung?", "Schüler-AuslandsBAföG ist ein Zuschuss ohne Rückzahlung, die Höhe klärt der Termin. Auch bei Wohngeld oder einer Bürgergeld-Aufstockung wird beraten.", "Den Antrag mehrere Monate vor der Abreise mitdenken, die Summe nicht hier."),
  row(35, "kosten", "Ist eine Ratenzahlung möglich?", "Ob der Veranstalter ratenweise zahlt, veröffentlicht die Seite nicht. bildungsdoc setzt keine zusätzliche Servicegebühr auf die Konditionen des Veranstalters.", "Die Zahlungsweise gehört in den Termin, ohne eine Zusage von hier."),
  row(36, "kosten", "Wie viel Taschengeld braucht mein Kind im Monat?", "Eine Summe nennt die Seite nicht. Das Kindergeld läuft während des Austauschs weiter, ob das als Taschengeld reicht, rechnet der Termin.", "Plant den Alltag mit, ohne eine Vorgabe aus dem Internet."),
  row(37, "kosten", "Wer zahlt Ausflüge und Einkäufe?", "Wer private Ausflüge und Einkäufe trägt, steht nicht als Regel auf der Seite. Die Gastfamilie nimmt ohne Bezahlung auf, das ersetzt keine privaten Ausgaben.", "Die Alltagsfrage klärt der Termin an eurem Programm."),
  row(38, "kosten", "Wie sind Flüge und Versicherungen geregelt?", "Beträge für Flüge nennen wir nicht. Beim Schüleraustausch sind Kranken-, Unfall- und Haftpflichtschutz genannt, wer den Flug bucht, ist kein veröffentlichter Ablauf.", "Beides gehört in den Termin zum konkreten Veranstalter."),
  row(39, "kosten", "Was gilt finanziell, wenn der Aufenthalt vorzeitig endet?", "Eine finanzielle Regel für einen Abbruch steht nicht als Betrag auf der Seite. Es gelten die Konditionen des Veranstalters, bildungsdoc setzt keine zusätzliche Servicegebühr.", "Abbruch und Familienwechsel sind nicht dasselbe und gehören ins Gespräch."),
  row(40, "kosten", "Gibt es versteckte Kosten?", "Eine Liste versteckter Posten veröffentlicht die Seite nicht. bildungsdoc setzt keine zusätzliche Servicegebühr auf, gezahlt wird an den Veranstalter.", "Legt im Termin offen, was euch unklar ist, statt Posten zu vermuten."),
  row(41, "heimweh", "Was tun wir, wenn unser Kind starkes Heimweh hat?", "Bei Heimweh ist die Mentorin der beschriebene Weg. Einen weiteren Ablauf für Heimweh gibt die Seite nicht her.", "Sagt im Termin, wie ihr als Eltern in so einem Moment erreichbar sein wollt."),
  row(42, "heimweh", "Welche emotionale Unterstützung gibt es aus der Ferne?", "Beschrieben sind Mentorin, Hotline und die Betreuung in Deutschland. Ein eigenes Beratungsformat nur für Heimweh steht nicht auf der Seite.", talk),
  row(43, "heimweh", "Wie oft können wir telefonieren?", "Eine Häufigkeit veröffentlicht die Seite nicht. Kontaktregeln hängen vom Programm und von der Familie und stehen so nicht fest.", "Vereinbart die Erwartung im Termin, ohne eine Zahl von hier."),
  row(44, "heimweh", "Was passiert, wenn mein Kind nach Hause möchte?", "Einen Abbruch-Ablauf gibt die Seite nicht her. Beschrieben ist der Weg in der Familie: Gespräch, Mentorin, ein Wechsel erst zuletzt.", "Nach Hause wollen und die Familie wechseln sind zwei verschiedene Themen."),
  row(45, "heimweh", "Was ist, wenn mein Kind sich einsam fühlt?", "Die Mentorin ist die erste Ansprechperson, auch bei Heimweh. Wie Freundschaften entstehen, ist kein garantierter Ablauf.", "Die Sorge gehört in den Termin, bevor ihr aus der Ferne eingreift."),
  row(46, "heimweh", "Wer hilft meinem Kind bei persönlichen Problemen?", "Zuerst die Mentorin, dazu die Hotline der Partnerorganisation und der Betreuung in Deutschland. Weitere Stellen nennt die Seite nicht.", talk),
  row(47, "heimweh", "Woran erkennen wir, dass es unserem Kind gut geht?", "Beschrieben sind monatliche Sprechtage oder Treffen und Feedback der Schülerinnen und Schüler. Ein festes Ampelsystem für Eltern gibt es nicht.", "Welche Rückmeldung ihr braucht, sagt ihr im Termin."),
  row(48, "heimweh", "Was ist, wenn mein Kind keine Freunde findet?", "Einen Ablauf dafür veröffentlicht die Seite nicht. Die Mentorin bleibt die erste Ansprechperson, Freundschaften sind nicht zugesagt.", talk),
  row(49, "heimweh", "Wie viel Kontakt nach Hause ist sinnvoll?", "Eine empfohlene Menge veröffentlicht die Seite nicht. Zu viel oder zu wenig ist eine Frage an die konkrete Situation, nicht an eine Regel.", "Besprecht eure Vorstellung im Termin, ohne eine Vorgabe."),
  row(50, "heimweh", "Wie stellen wir uns als Eltern auf die Abwesenheit ein?", "Die Beratung unterscheidet, was Schüler suchen und was Eltern brauchen: Betreuung und eine klare Finanzierung ohne Beträge hier. Entschieden wird zu Hause, ohne Zeitdruck.", "Nutzt den Termin, um eure eigene Unruhe zu sortieren, nicht nur die des Kindes."),
  row(51, "organisation", "Wann ist der beste Zeitpunkt für den Aufenthalt?", "Empfohlen sind 12 bis 18 Monate vorher, später gibt es weniger Auswahl. Der passende Monat hängt von Schule, Freistellung und Programm ab.", "Legt den Wunschtermin mit der Schule und im Gespräch fest."),
  row(52, "organisation", "Wie lange vorher sollten wir planen?", "Die Seite empfiehlt 12 bis 18 Monate. Die Beratung ist nur mit Termin, die Schule sollte vorher einbezogen werden.", "Fangt mit dem Gespräch an, nicht mit einer Unterschrift."),
  row(53, "organisation", "Welche Voraussetzungen muss mein Kind erfüllen?", "Für USA Classic: 15 bis 17 Jahre an einer weiterführenden Schule, für die USA mindestens drei Jahre Englisch, solide Gesundheit. Bei den Noten zählen Ausdauer und Lernwille, kein Einserschnitt.", "Andere Programme haben andere Alter, das trennt der Termin."),
  row(54, "organisation", "Welche Dokumente werden benötigt?", "Eine Dokumentenliste veröffentlicht die Seite nicht. Der Veranstalter führt die Formalitäten, was ihr selbst einreicht, steht hier nicht.", talk),
  row(55, "organisation", "Wie läuft das Visum?", "Ein Visum gehört zur Vorbereitung. Einen Schrittplan dafür gibt die Seite nicht her.", "Was ihr selbst einreicht, klärt der Termin mit dem Veranstalter."),
  row(56, "organisation", "Welche Impfungen sind nötig?", "Eine Impfliste veröffentlicht die Seite nicht. Das hängt vom Ziel ab und gehört in den Termin, nicht in eine allgemeine Vorgabe.", "Klärt das mit der reisemedizinischen Stelle, die Beratung ersetzt das nicht."),
  row(57, "organisation", "Welche Sprachkenntnisse braucht mein Kind vor der Abreise?", "Für die USA sind mindestens drei Jahre Englisch genannt. Offenheit zählt mit, ein Einserschnitt ist nicht verlangt.", "Die eigene Einschätzung bringt ihr ins Gespräch mit."),
  row(58, "organisation", "Wie wird mein Kind auf das Leben im Ausland vorbereitet?", "Der beschriebene Weg ist Kontakt, Termin, Finanzierung, Entscheidung zu Hause, dann der Veranstalter. Ein Vorbereitungskurs mit festem Inhalt steht nicht auf der Seite.", "Kein Programm von der Stange, die Vorbereitung entsteht im Gespräch."),
  row(59, "organisation", "Was sollte in den Koffer?", "Eine Packliste veröffentlicht die Seite nicht. Was das Ziel und die Jahreszeit brauchen, klärt der Termin, nicht eine allgemeine Liste.", "Packt nichts nach Hörensagen, fragt den Veranstalter im Gespräch."),
  row(60, "organisation", "Wer bucht Flüge und Anreise?", "Wer den Flug bucht, ist nicht als Ablauf veröffentlicht. Organisation und Durchführung liegen beim Veranstalter, Beträge nennen wir nicht.", "Die Anreise des konkreten Programms gehört in den Termin."),
  row(61, "betreuung", "Wer ist während des Jahres unser Ansprechpartner?", "Für den Schüleraustausch sind die Mentorin vor Ort und die Betreuung in Deutschland genannt. Die Namen der Veranstalter stehen hier nicht.", "Welcher Kanal für euch gilt, sagt der Termin zum gewählten Programm."),
  row(62, "betreuung", "Gibt es regelmäßige Gespräche?", "Ja, monatliche Sprechtage oder Treffen mit der Mentorin sind beschrieben. Einen anderen Rhythmus gibt die Seite nicht vor.", "Wenn ihr einen engeren Takt braucht, ist das ein Thema für den Termin."),
  row(63, "betreuung", "Wie oft werden wir als Eltern informiert?", "Eine feste Frequenz an die Eltern veröffentlicht die Seite nicht. Beschrieben sind Feedback der Schülerinnen und Schüler sowie die Hotline.", "Sagt im Termin, welche Rückmeldung ihr erwartet."),
  row(64, "betreuung", "Was passiert bei Problemen in der Schule?", "Die Mentorin ist die erste Ansprechperson. Einen eigenen Schul-Eskalationsablauf gibt die Seite nicht her.", talk),
  row(65, "betreuung", "Wie schnell ist jemand erreichbar?", "Genannt ist eine Hotline rund um die Uhr, keine Minutenzahl. Die Mentorin bleibt daneben die erste Ansprechperson vor Ort.", "Die Erreichbarkeit des konkreten Programms bestätigt der Termin."),
  row(66, "betreuung", "Gibt es eine persönliche Betreuung vor Ort?", "Ja, die Mentorin ist persönlich vor Ort beschrieben, dazu der Empfang am Flughafen mit der Gastfamilie. Das ist der Schüleraustausch, nicht automatisch jedes Kurzformat.", "Für Kurzprogramme sind Notfallkontakte der Partner genannt, den Unterschied klärt der Termin."),
  row(67, "betreuung", "Was passiert bei Konflikten mit Mitschülern oder der Gastfamilie?", "Bei der Familie: Gespräch, Mentorin, Wechsel erst zuletzt. Einen Ablauf für Konflikte mit Mitschülern veröffentlicht die Seite nicht.", "Beides gehört in den Termin, ohne die beiden Fälle gleichzusetzen."),
  row(68, "betreuung", "Gibt es Treffen mit anderen Austauschschülern?", "Ob es feste Treffen der Gruppe gibt, steht nicht auf der Seite. Beschrieben sind die Sprechtage oder Treffen mit der Mentorin.", talk),
  row(69, "betreuung", "Was passiert, wenn mein Kind gegen Regeln verstößt?", "Einen Sanktionsablauf veröffentlicht die Seite nicht. Die Mentorin ist die genannte Ansprechperson, die Regeln der Organisation stehen hier nicht im Einzelnen.", talk),
  row(70, "betreuung", "Bleibt die Betreuung über das ganze Jahr?", "Mentorin, monatliche Sprechtage oder Treffen und die Hotline sind für den Aufenthalt beschrieben. Nach der Rückkehr aus einem Auslandsjahr nach dem Abi bleibt bildungsdoc ansprechbar.", "Wie lang die Betreuung bei einem kürzeren Format reicht, sagt der Termin."),
  row(71, "kontakt", "Wie oft haben wir Kontakt zu unserem Kind?", "Eine Vorgabe zur Häufigkeit veröffentlicht die Seite nicht. Das hängt von Programm, Familie und dem Kind ab.", "Klärt eure Erwartung im Termin, ohne eine Zahl von hier."),
  row(72, "kontakt", "Gibt es Einschränkungen bei der Handynutzung?", "Eine Handyregel veröffentlicht die Seite nicht. Ob die Gastfamilie eigene Absprachen trifft, steht nicht fest.", talk),
  row(73, "kontakt", "Welche Kommunikationsmöglichkeiten gibt es?", "Die Seite nennt Hotline, Mentorin und die Betreuung in Deutschland, nicht eine Liste von Apps. Was das Kind im Alltag nutzt, ist nicht vorgeschrieben.", "Die Kanäle des konkreten Programms sagt der Termin."),
  row(74, "kontakt", "Was tun wir, wenn unser Kind nicht erreichbar ist?", "Einen Ablauf für Nichterreichbarkeit veröffentlicht die Seite nicht. Die Hotline und die Mentorin sind die genannten Wege.", "Wartet nicht auf eine erfundene Frist, das gehört sofort ins Gespräch mit der Betreuung."),
  row(75, "kontakt", "Dürfen wir jederzeit anrufen?", "Eine Erlaubnis oder ein Verbot dazu steht nicht auf der Seite. Die Hotline ist rund um die Uhr beschrieben, der private Anruf beim Kind ist keine veröffentlichte Regel.", talk),
  row(76, "kontakt", "Was ist, wenn unser Kind weniger Kontakt möchte?", "Eine Regel dafür veröffentlicht die Seite nicht. Die Mentorin kann einordnen, ob das zum Ankommen gehört oder ein Warnzeichen ist.", "Lasst das im Termin vorbesprechen, statt es allein zu deuten."),
  row(77, "kontakt", "Dürfen wir Eltern unser Kind besuchen?", "Ob Besuche erlaubt sind, steht nicht auf der Seite. Das ist eine Frage an den Veranstalter und die Familie, keine Zusage von hier.", talk),
  row(78, "kontakt", "Wie läuft die Kommunikation mit der Gastfamilie?", "Ob und wann ihr die Familie direkt erreicht, ist nicht als Ablauf veröffentlicht. Der Weg über die Mentorin ist der beschriebene.", "Den Kontaktwunsch sagt ihr im Termin, bevor die Familie feststeht."),
  row(79, "kontakt", "Können wir an wichtigen Ereignissen teilhaben?", "Eine Zusage dazu gibt die Seite nicht. Welche Ereignisse ihr mitbekommt, hängt vom Kontakt ab, den ihr im Termin besprecht.", "Nennt die Ereignisse, die euch wichtig sind, ohne einen Anspruch abzuleiten."),
  row(80, "kontakt", "Wie bleibt die Beziehung trotz Entfernung tragfähig?", "Eine Methode dafür veröffentlicht die Seite nicht. Die Beratung trennt, was das Kind vor Ort braucht und was Eltern an Rückmeldung brauchen.", "Das ist ein Gespräch über eure Erwartung, nicht über eine Technik."),
  row(81, "freizeit", "Wie sieht die Freizeit meines Kindes aus?", "Einen Freizeitplan veröffentlicht die Schüleraustausch-Seite nicht. Der Rahmen ist Schule und Gastfamilie.", "Ob und wann Ausflüge möglich sind, klärt der Termin."),
  row(82, "freizeit", "Kann mein Kind in einen Sportverein?", "Ob ein Verein möglich ist, steht nicht auf der Seite. Das hängt von Ort und Familie ab und ist keine Zusage.", talk),
  row(83, "freizeit", "Wie findet mein Kind neue Freunde?", "Einen Ablauf dafür gibt es nicht. Bei Sprachreisen ist beschrieben, dass Freundschaften oft früh entstehen, für das Schuljahr ist das nicht zugesagt.", "Die Erwartung an Freundschaft gehört ins Gespräch, nicht in ein Versprechen."),
  row(84, "freizeit", "Wie geht mein Kind mit kulturellen Unterschieden um?", "Die Seite beschreibt das Auslandsjahr als Training von Selbstständigkeit und Verständigung im Alltag, nicht als Kursmodul. Wie das einzelne Kind damit umgeht, ist nicht vorhergesagt.", "Sprecht im Termin über die Offenheit, die ihr schon seht."),
  row(85, "freizeit", "Welche Regeln und Traditionen gelten vor Ort?", "Eine Regel- oder Traditionsliste veröffentlicht die Seite nicht. Sie hängen von Familie, Schule und Region ab.", talk),
  row(86, "freizeit", "Darf mein Kind eigenständig reisen?", "Einen Reiseplan und eine Erlaubnis dazu veröffentlicht die Schüleraustausch-Seite nicht. Der Rahmen bleibt Schule und Gastfamilie.", "Ob Reisen möglich sind, klärt der Termin, ohne einen Ablauf von hier."),
  row(87, "freizeit", "Wie viel Freiheit hat mein Kind?", "Ein Freiheitsmaß veröffentlicht die Seite nicht. Beschrieben ist das Leben in Schule und Gastfamilie, nicht ein offenes Reisejahr.", "Die Freiheit des konkreten Programms ordnet der Termin."),
  row(88, "freizeit", "Was passiert bei kulturellen Missverständnissen?", "Einen Ablauf dafür gibt die Seite nicht her. Die Mentorin ist die erste Ansprechperson, wenn etwas schief liegt.", talk),
  row(89, "freizeit", "Welche Fähigkeiten entwickelt mein Kind?", "Die Seite nennt Selbstständigkeit, Mut, Kommunikation und Problemlösung als das, was der Aufenthalt trainiert. Das ist kein Kurs mit Abschluss, sondern der Alltag.", "Welche Fähigkeit ihr euch für euer Kind wünscht, sagt ihr im Termin."),
  row(90, "freizeit", "Wie verändert sich unser Kind durch den Aufenthalt?", "Die Seite beschreibt mehr Selbstständigkeit und einen klareren Blick, keine Garantie für eine bestimmte Veränderung. Nach der Rückkehr sagen viele, es sei eine starke Zeit gewesen, das ist die Formulierung der Seite, kein Einzelbericht.", "Erwartet keine festgelegte Persönlichkeit, sondern ein Gespräch über euer Kind."),
  row(91, "rueckkehr", "Wie gelingt die Integration in den deutschen Alltag?", "Einen Integrationsablauf veröffentlicht die Seite nicht. Nach einem Auslandsjahr nach dem Abi bleibt bildungsdoc ansprechbar.", "Die Rückkehr ist ein eigenes Thema für den Termin, nicht ein Automatismus."),
  row(92, "rueckkehr", "Wird unser Kind sich verändert haben?", "Die Seite rechnet mit mehr Selbstständigkeit und Sprachsicherheit, ohne eine bestimmte Veränderung zuzusagen. Wie stark das ausfällt, steht vorher nicht fest.", "Sprecht darüber als Möglichkeit, nicht als Versprechen."),
  row(93, "rueckkehr", "Kann ich mehrere Auslandsprogramme kombinieren?", "Ja, sofern Visabestimmungen und Programmtermine es zulassen. Du kannst beispielsweise mit einer Sprachreise starten, anschließend durch Work & Travel deinen Alltag selbst finanzieren und bei einem Auslandspraktikum herausfinden, ob dein bisheriger Berufswunsch tatsächlich zu dir passt.", talk),
  row(94, "rueckkehr", "Was ist, wenn mein Kind nicht mehr ins alte Umfeld passt?", "Einen Ablauf dafür veröffentlicht die Seite nicht. Die Beratung bleibt für die Einordnung ansprechbar, eine Lösung ist nicht vorgegeben.", "Das ist ein Gespräch nach der Rückkehr, nicht eine Diagnose im Voraus."),
  row(95, "rueckkehr", "Wie geht es schulisch nach der Rückkehr weiter?", "Das hängt von Bundesland, Schulform und Leistung ab. Eine Anerkennung oder eine Rückkehr in die alte Klasse ist nicht pauschal zugesagt.", "Klärt das mit der Schule, bevor der Aufenthalt beginnt."),
  row(96, "rueckkehr", "Welche Vorteile hat der Aufenthalt für die spätere Laufbahn?", "Die Seite beschreibt Sprachsicherheit, Selbstständigkeit und den Umgang mit anderen Herkünften als das, was der Alltag trainiert. Einen Nachweis oder eine Zusage eines Arbeitgebers gibt sie nicht.", "Welcher Vorteil zu eurem Kind passt, ordnet der Termin."),
  row(97, "rueckkehr", "Wie kann mein Kind die Sprachkenntnisse nachweisen?", "Ein Prüfungs- oder Zertifikatsweg ist nicht veröffentlicht. Die Seite beschreibt Sprachpraxis im Alltag, nicht ein Zeugnisformat.", "Ob ein Nachweis für euch nötig ist, klärt der Termin."),
  row(98, "rueckkehr", "Was ist, wenn das Jahr nicht wie geplant abgeschlossen wird?", "Einen Abbruch-Ablauf gibt die Seite nicht her. Beschrieben ist nur der Weg in der Familie: Gespräch, Mentorin, Wechsel zuletzt.", "Abbruch und Wechsel bleiben zwei Themen für den Termin."),
  row(99, "rueckkehr", "Wovon profitiert mein Kind langfristig?", "Die Seite nennt Selbstständigkeit, Kommunikation und den Blick über den Schulalltag hinaus. Einen garantierten späteren Nutzen spricht sie nicht aus.", "Der langfristige Sinn ist ein Gespräch über euer Kind, nicht über ein Muster."),
  row(100, "rueckkehr", "Woran erkennen wir, ob ein Auslandsjahr die richtige Entscheidung ist?", "Die Beratung fragt nach Ziel, Persönlichkeit und Voraussetzungen und entscheidet nicht für euch. Entschieden wird zu Hause, ohne Zeitdruck, nach dem Termin.", "Kommt mit den offenen Punkten, nicht mit einer fertigen Zusage."),
];
