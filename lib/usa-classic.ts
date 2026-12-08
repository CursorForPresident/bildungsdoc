export type UsaAudience = "schueler" | "eltern" | "alle";

export type UsaTopic =
  | "allgemein"
  | "regionswahl"
  | "schule"
  | "gastfamilie"
  | "eltern-aengste"
  | "kosten"
  | "bewerbung";

export type UsaFact = {
  id: string;
  question: string;
  answer: string;
  tip: string;
  audience: UsaAudience;
  topic: UsaTopic;
  sourceUrl: string;
  sourceLabel: string;
};

export const schueleraustauschUrl = "https://www.bildungsdoc.de/schueleraustausch/";

export const usaClassicPills = [
  { label: "Alter", value: "15–17 Jahre" },
  { label: "Beratung", value: "Dresden oder online" },
  { label: "Komplettes Jahr", value: "13.650 €" },
  { label: "Gastfamilie", value: "ohne Bezahlung" },
] as const;

export const usaClassicTopics: { id: UsaTopic | "alle"; label: string }[] = [
  { id: "alle", label: "Alle Themen" },
  { id: "allgemein", label: "Allgemein" },
  { id: "regionswahl", label: "Regionenwahl" },
  { id: "schule", label: "Schule" },
  { id: "gastfamilie", label: "Gastfamilie" },
  { id: "eltern-aengste", label: "Elternängste" },
  { id: "kosten", label: "Kosten" },
  { id: "bewerbung", label: "Bewerbung" },
];

export const usaClassicAudiences: { id: UsaAudience | "alle"; label: string }[] = [
  { id: "alle", label: "Alle" },
  { id: "schueler", label: "Schüler" },
  { id: "eltern", label: "Eltern" },
];

export const studentCards = [
  {
    title: "Schule vor Ort",
    text: "Johanna beschreibt ihr Classic-Jahr in Arizona: große Schule, lockerer Unterricht, nachmittags Sport, Cheerleading und Theater. Prom und Homecoming waren ihr Highlight. Das ist ihr Bericht, keine Zusage für jede High School.",
  },
  {
    title: "Stundenplan selbst",
    text: "Die Schüleraustausch-Seite sagt: Den Stundenplan stellst du selbst zusammen, auch mit berufsorientierten Fächern. Eine Folge fasst zusammen, dass Freunde mit USA-Jahr ihre Fächer selbst gewählt haben. Welche Kurse an deiner Schule liegen, steht vorher nicht fest.",
  },
  {
    title: "Gastfamilie",
    text: "Gastfamilien nehmen ohne Bezahlung auf, die Schulen verlangen in dieser Beschreibung keine Gebühren. Neue Familien werden geprüft, unter anderem mit Führungszeugnis und Gespräch. Die Platzierung läuft über die Partnerorganisation.",
  },
  {
    title: "Alter und Klasse",
    text: "15 bis 17 Jahre an einer weiterführenden Schule. G8 nach der 9. und 10. Klasse, G9 nach der 10. und 11., Ober- und Realschule nach der 10. Johanna startet mit G9 nach der 11. Klasse.",
  },
] as const;

export const parentTabCards = [
  {
    title: "Ansprechpartner vor Ort",
    text: "Am Flughafen empfangen Gastfamilie und Mentorin. Die Mentorin ist die erste Ansprechpartnerin, mit Sprechtagen und Treffen. Dazu nennt die Seite eine 24/7-Notfallhotline.",
  },
  {
    title: "Was das Jahr kostet",
    text: "13.650 € für ein komplettes Jahr, plus Visum und Taschengeld. Das Taschengeld setzt die Seite mit dem weiterlaufenden Kindergeld gleich. Die Beratung selbst ist kostenfrei.",
  },
  {
    title: "Was geprüft wird",
    text: "Bonität, Toleranz, Führungszeugnis aller Volljährigen, Psychologengespräch, Wohnung, Zimmer und Zeit. Im ersten Jahr folgen Überprüfungen, danach Betreuung und monatliches Schüler-Feedback.",
  },
  {
    title: "Entscheidung ohne Druck",
    text: "Vor der Anmeldung berät bildungsdoc Schüler und Eltern persönlich. Nicht der schnelle Vertrag steht im Mittelpunkt, sondern die Entscheidung in der Familie. Welcher Anbieter passt, ist Teil dieses Gesprächs.",
  },
] as const;

export const parentConcerns = [
  {
    title: "Sicherheit",
    text: "Die Schüleraustausch-Seite beschreibt geprüfte Familien, einen Betreuer in der Nähe, Hotline, Kranken-, Unfall- und Haftpflichtversicherung und einen Wechsel nach Gesprächen. Das ist ihre Darstellung, kein zusätzliches Versprechen dieser Website.",
  },
  {
    title: "Wenn die Chemie hakt",
    text: "Zuerst reden, die Mentorin vermittelt. Ein Wechsel ist die letzte Option. Johanna musste wechseln und sagt rückblickend, das sei das Beste für sie gewesen. Startschwierigkeiten liegen laut Hinweis nicht automatisch an der Familie.",
  },
  {
    title: "Geld und Zuschuss",
    text: "Die Seite sagt, der Austausch sei nicht nur für Besserverdienende, und berät auch bei Wohngeld oder Bürgergeld-Aufstockung. Schüler-AuslandsBAföG: bis zu 9.000 € bei zum Beispiel zwölf Monaten, Stand November 2026. Die eigene Höhe klärt der Termin.",
  },
  {
    title: "Schule zu Hause",
    text: "Ob das Jahr wiederholt wird, hängt von Bundesland, Schulform und Leistung ab. Eine Freistellung gibt es für Gymnasiasten nur ohne Versetzungsgefährdung. Das vor der Bewerbung mit der Schule klären.",
  },
] as const;

export const classicCompare = [
  {
    title: "Aufpreis, keine Garantie",
    text: "Beim USA Classic bieten Organisationen oft eine Regionenwahl für etwa 1.000 € an, ohne Garantie. Die Seite beschreibt das als häufigen Aufpreis, nicht als eigenes Programm mit festen drei Unterschieden.",
  },
  {
    title: "Keine Familie, Aufpreis zurück",
    text: "Findet sich in der Wunschregion keine Gastfamilie, wird der Aufpreis erstattet und die Platzierung erfolgt im Land. Die Suche kann sich verlängern, eine passende Familie woanders kann währenddessen fehlen.",
  },
  {
    title: "Select ist der andere Weg",
    text: "Für alle Länder gibt es Select-Programme: Wunschschule und damit Wunschregion. Weitere feste Produktunterschiede in drei Punkten nennt die Schüleraustausch-Seite nicht.",
  },
] as const;

const site = schueleraustauschUrl;
const johannaReview = "https://www.youtube.com/watch?v=qNMgrjqAEXQ";
const johannaBefore = "https://www.youtube.com/watch?v=IipLfDzXDJ4";
const hostFamilies = "https://www.youtube.com/watch?v=npA_ISyaeYU";
const subjects = "https://www.youtube.com/watch?v=D0JtB6EJIiU";
const emilia = "https://www.youtube.com/watch?v=ANEQE-H5Thk";
const rana = "https://www.youtube.com/watch?v=LJF53dM8C_U";
const counseling = "https://www.youtube.com/watch?v=WdH5cb1Zd4Q";
const duration = "https://www.youtube.com/watch?v=mSaPsNW-EL8";

export const usaClassicFeaturedIds = ["preis", "region", "alter", "pruefung", "konflikt", "sicherheit"] as const;

export const usaClassicFacts: UsaFact[] = [
  {
    id: "was",
    question: "Was ist USA Classic?",
    answer:
      "Auf der Schüleraustausch-Seite ist USA Classic der Bestseller für ein komplettes High-School-Jahr. Johanna beschreibt ihr Jahr in Arizona mit großer Schule, lockerem Unterricht und Nachmittagen in Sport, Cheerleading und Theater. Gastfamilien nehmen ohne Bezahlung auf.",
    tip: "Ob Classic zu dir passt, klären wir im Gespräch, nicht über einen Automatismus.",
    audience: "alle",
    topic: "allgemein",
    sourceUrl: johannaReview,
    sourceLabel: "Folge: Johannas Rückblick",
  },
  {
    id: "preis",
    question: "Was kostet USA Classic?",
    answer:
      "Für ein komplettes Jahr nennt die Schüleraustausch-Seite 13.650 € plus Visum plus Taschengeld. Das Taschengeld beschreibt sie als das weiterlaufende Kindergeld. Die Beratung kostet nichts extra, es gilt der Katalogpreis des Veranstalters.",
    tip: "Visum, Taschengeld und Zuschuss ändern die Summe. Die rechnen wir am Termin durch.",
    audience: "alle",
    topic: "kosten",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "region",
    question: "Kann ich Ort oder Region aussuchen?",
    answer:
      "Organisationen bieten oft eine Regionenwahl gegen etwa 1.000 € an, ohne Garantie. Ohne Gastfamilie dort wird der Aufpreis erstattet und irgendwo im Land platziert. Die passende Familie gilt der Seite als wichtiger als der Ort.",
    tip: "Eine Wunschregion kann die Suche verlängern. Das besprechen wir vor der Anmeldung.",
    audience: "eltern",
    topic: "regionswahl",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "select",
    question: "Was ist der Unterschied zu Select?",
    answer:
      "Select-Programme gibt es laut Seite für alle Länder: Du suchst die Wunschschule und damit die Region. Beim Classic ist die Regionenwahl nur der oft angebotene Aufpreis ohne Garantie. Drei feste weitere Unterschiede nennt die Seite nicht.",
    tip: "Die Priorität ist entweder die Familie oder der Ort. Danach wählen wir den Weg.",
    audience: "alle",
    topic: "regionswahl",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "alter",
    question: "Wie alt muss ich sein, und nach welcher Klasse?",
    answer:
      "Zwischen 15 und 17 Jahren, an einer weiterführenden Schule. G8 nach der 9. und 10. Klasse, G9 nach der 10. und 11., Ober- und Realschule nach der 10. Johanna startet mit G9 nach der 11. Klasse.",
    tip: "Sprich vor der Bewerbung mit Schulleitung oder Oberstufenberatung.",
    audience: "schueler",
    topic: "allgemein",
    sourceUrl: johannaBefore,
    sourceLabel: "Folge: Johanna vor dem Start",
  },
  {
    id: "dauer",
    question: "Welche Dauer ist offiziell genannt?",
    answer:
      "Die Seite nennt 4 bis 8 Wochen, einen Term, ein Semester oder ein komplettes Schuljahr. Im Gespräch mit der Schule nennt sie die Beispiele 1, 3, 5 oder 10 Monate. 5/6 oder 10/11 Monate stehen dort nicht.",
    tip: "Die Länge hängt von Persönlichkeit, Alter, Ziel und der Freistellung ab. Eine Folge stellt die Dauerfrage, die Antwort steht nur auf der Seite.",
    audience: "alle",
    topic: "allgemein",
    sourceUrl: duration,
    sourceLabel: "Folge: Dauer, Sprache, Planung",
  },
  {
    id: "schule",
    question: "Wie sieht der Schulalltag aus?",
    answer:
      "Johanna beschreibt für Arizona eine große Schule, lockeren Unterricht und Nachmittage mit Sport, Cheerleading und Theater. Prom und Homecoming nennt sie als Highlight. Das gilt für ihren Bericht, nicht für jede Schule.",
    tip: "Bundesstaat und Schule stehen beim Classic vorher nicht fest.",
    audience: "schueler",
    topic: "schule",
    sourceUrl: johannaReview,
    sourceLabel: "Folge: Johannas Rückblick",
  },
  {
    id: "faecher",
    question: "Kann ich die Fächer selbst wählen?",
    answer:
      "Ja, so steht es auf der Schüleraustausch-Seite, auch mit berufsorientierten und deutschen Fächern. Eine Folge sagt, Freunde mit USA-Jahr hätten ihren Stundenplan selbst zusammengestellt. Das konkrete Angebot der High School steht vorher nicht fest.",
    tip: "Die Fächerliste auf der Programmseite ist eine Orientierung, kein fertiger Plan.",
    audience: "schueler",
    topic: "schule",
    sourceUrl: subjects,
    sourceLabel: "Folge: Stundenplan",
  },
  {
    id: "sprachreise",
    question: "Was unterscheidet das von einer Sprachreise?",
    answer:
      "Die Folge mit Rana zu ihrem High-School-Jahr in Georgia stellt genau diese Frage. Ihre Antwort steht nicht in der Beschreibung. Auf der Website sind es zwei Programme: Sprachreise über wenige Wochen, Austausch mit High School und Gastfamilie.",
    tip: "Welches Format passt, hängt von Dauer und Ziel ab.",
    audience: "schueler",
    topic: "schule",
    sourceUrl: rana,
    sourceLabel: "Folge: Einblicke USA, Georgia",
  },
  {
    id: "pruefung",
    question: "Wie werden Gastfamilien geprüft?",
    answer:
      "Neue Familien kommen über Schulen, Sportvereine und Kirchengemeinden. Geprüft werden Bonität, Toleranz, Führungszeugnis aller Volljährigen und ein Psychologengespräch, dazu Wohnung, Zimmer und Zeit. Danach folgen Überprüfungen und monatliches Feedback.",
    tip: "Bei gleichgeschlechtlichen Paaren holt die Organisation das Einverständnis von Eltern und Schülern vorher ein.",
    audience: "eltern",
    topic: "gastfamilie",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "ohne-geld",
    question: "Bekommen Gastfamilien Geld?",
    answer:
      "Die Folge zu High School in den USA und Australien sagt: Familien nehmen auf, ohne Geld zu bekommen, und Schulen verlangen keine Gebühren. Die Schüleraustausch-Seite spricht davon, dass Familien kostenlos aufnehmen. Warum eine einzelne Familie das tut, steht dort nicht.",
    tip: "Die Motivation der Familie ist ein Gesprächsthema, kein fertiger Satz von uns.",
    audience: "alle",
    topic: "gastfamilie",
    sourceUrl: hostFamilies,
    sourceLabel: "Folge: Ehrenamtliche Gastfamilien",
  },
  {
    id: "formen",
    question: "Welche Familienformen nennt die Seite?",
    answer:
      "Familien mit Kindern, Alleinerziehende mit Kind, ältere Paare und Senioren, gleichgeschlechtliche Paare mit Kindern. Männer erhalten aus Schutzgründen keine Austauschschülerinnen. Eine bestimmte Form wird nicht zugesagt.",
    tip: "Wünsche dazu gehören in die Beratung, nicht in eine Garantie.",
    audience: "eltern",
    topic: "gastfamilie",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "mentor",
    question: "Wer ist vor Ort ansprechbar?",
    answer:
      "Gastfamilie und Mentorin empfangen am Flughafen. Die Mentorin ist die erste Ansprechpartnerin, mit monatlichen Sprechtagen und Treffen. Zusätzlich gibt es eine 24/7-Hotline der Partnerorganisation und der deutschen Betreuung.",
    tip: "Die Mentorin ist auch der Weg bei Heimweh oder Streit.",
    audience: "eltern",
    topic: "gastfamilie",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "konflikt",
    question: "Was, wenn es mit der Gastfamilie nicht klappt?",
    answer:
      "Zuerst reden, wie zu Hause, die Mentorin vermittelt, ein Wechsel ist die letzte Option. Johanna musste wechseln und hält das rückblickend für das Beste; die zweite Familie bleibe.",
    tip: "Der Hinweis der Seite: Am Anfang liegt es nicht immer an der Familie, manchmal an den eigenen Gewohnheiten.",
    audience: "eltern",
    topic: "eltern-aengste",
    sourceUrl: johannaReview,
    sourceLabel: "Folge: Johannas Rückblick",
  },
  {
    id: "wechsel",
    question: "Kommt ein Wechsel öfter vor?",
    answer:
      "Die Seite beschreibt ihn als letzten Schritt, nicht als Normalfall. Auch Emilia erzählt, warum sie gewechselt hat; den Grund nennt die Beschreibung nicht. Häufigkeiten stehen in den geprüften Texten nicht.",
    tip: "Ein Wechsel ist kein Abbruch des Jahres. Einen Abbruch-Ablauf nennen die Quellen nicht.",
    audience: "alle",
    topic: "gastfamilie",
    sourceUrl: emilia,
    sourceLabel: "Folge: Emilia",
  },
  {
    id: "sicherheit",
    question: "Wie beschreibt die Seite die Sicherheit?",
    answer:
      "Geprüfte Familien, ein Betreuer in der Nähe, 24/7-Hotline, Auslands-Kranken-, Unfall- und Haftpflichtversicherung, Wechsel nach Gesprächen. Die Seite schreibt, das Kind sei nicht allein. Das ist ihre Aussage, keine zusätzliche Garantie.",
    tip: "Welche Versicherung im Programm steckt, steht im Katalog des Veranstalters.",
    audience: "eltern",
    topic: "eltern-aengste",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "aengste",
    question: "Welche Ängste spricht die Vorbereitung an?",
    answer:
      "Die Folge vor Johannas Abflug fragt nach Ängsten von ihr und den Eltern, nach dem Abschied von Freunden und danach, ob die Gastfamilie schon feststeht. Die Antworten stehen in der Beschreibung nicht. bildungsdoc schreibt dort: Mit gültigem Vertrag der Organisation gibt es eine Gastfamilie.",
    tip: "Die Stimmung vor dem Abflug ist ein Beratungspunkt, keine Checkliste aus dem Video.",
    audience: "eltern",
    topic: "eltern-aengste",
    sourceUrl: johannaBefore,
    sourceLabel: "Folge: Johanna vor dem Start",
  },
  {
    id: "einkommen",
    question: "Ist das nur etwas für hohe Einkommen?",
    answer:
      "Die Seite sagt nein und nennt Beratungen auch bei Wohngeld oder Bürgergeld-Aufstockung. Schüler-AuslandsBAföG: bis zu 9.000 € bei zum Beispiel zwölf Monaten, Stand November 2026. Ältere Videos nennen andere Beträge; es gilt der Stand der Seite.",
    tip: "Die eigene Höhe und der Antrag gehören in den Termin. Eine Servicegebühr von bildungsdoc gibt es nicht.",
    audience: "eltern",
    topic: "kosten",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "kindergeld",
    question: "Läuft das Kindergeld weiter?",
    answer:
      "Ja. Der Anspruch bleibt während des Austauschs bestehen, auch direkt nach der Oberschule oder Realschule. Viele Familien nutzen es als Taschengeld. Beim USA Classic ist das Taschengeld auf der Seite genau so beschrieben.",
    tip: "Ob das bei euch reicht, rechnen wir gemeinsam.",
    audience: "eltern",
    topic: "kosten",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "bewerbung",
    question: "Wie läuft die Bewerbung?",
    answer:
      "Vor der ersten Anmeldung berät bildungsdoc Schüler und Eltern, ohne auf einen schnellen Vertrag zu drängen. Die Familie bespricht die Entscheidung in Ruhe. Einen gültigen Vertrag der Organisation verbindet die Johanna-Folge mit einer Gastfamilie.",
    tip: "Der Satz zur Gastfamilie steht so in der Videobeschreibung, als Hinweis von bildungsdoc.",
    audience: "alle",
    topic: "bewerbung",
    sourceUrl: johannaBefore,
    sourceLabel: "Folge: Johanna vor dem Start",
  },
  {
    id: "planung",
    question: "Wann sollte die Planung beginnen?",
    answer:
      "Die Schüleraustausch-Seite empfiehlt 12 bis 18 Monate vor der Abreise. Wer später startet, hat weniger Auswahl. Die Beratung ist kostenfrei und nur mit Termin.",
    tip: "Für Eltern ist oft zuerst die Finanzierung interessant.",
    audience: "alle",
    topic: "bewerbung",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "anbieter",
    question: "Wer wählt die Partnerorganisation?",
    answer:
      "Die Beratung fragt, welcher Anbieter passt, und vermittelt an geprüfte Veranstalter mit Sitz in Deutschland. Durch die Vermittlung entsteht keine zusätzliche Gebühr, Organisation und Bezahlung liegen beim Veranstalter. Namen nennen wir hier nicht.",
    tip: "Die Auswahl der Organisation ist Teil des Termins.",
    audience: "alle",
    topic: "bewerbung",
    sourceUrl: counseling,
    sourceLabel: "Folge: Beratung zum Schüleraustausch",
  },
  {
    id: "freistellung",
    question: "Muss das Schuljahr zu Hause wiederholt werden?",
    answer:
      "Das hängt von Bundesland, Schulform und Leistungen ab. Eine Freistellung für Gymnasiasten gibt es nur ohne Versetzungsgefährdung vor der Abreise. Bei kürzeren Aufenthalten ist eine Anerkennung eher möglich.",
    tip: "Kläre das mit der Schule, bevor du dich bewirbst, auch bei 1, 3, 5 oder 10 Monaten.",
    audience: "eltern",
    topic: "schule",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
  {
    id: "sprache",
    question: "Wie gut muss das Englisch sein?",
    answer:
      "Für englischsprachige Länder nennt die Seite mindestens drei Jahre Sprachunterricht. Bei den Noten zählen Ausdauer und Lernwille, kein Einserschnitt. Offenheit, Toleranz und Neugier nennt sie als persönliche Voraussetzung.",
    tip: "Eine Folge fragt nach der optimalen Sprache. Die konkrete Antwort steht in der Beschreibung nicht, nur die Regel der Seite.",
    audience: "schueler",
    topic: "allgemein",
    sourceUrl: duration,
    sourceLabel: "Folge: Dauer, Sprache, Planung",
  },
  {
    id: "start",
    question: "Wie nah am Abflug war Johannas Zusage?",
    answer:
      "19 Tage nach dem Interview saß sie im Flieger nach Phoenix. Ob die Gastfamilie im Interview schon feststand, lässt die Beschreibung offen. Sie nimmt dich in die Gefühlswelt vor dem Start mit, ohne die Antworten auszuschreiben.",
    tip: "Bis zum Abflug bleibt Vorbereitung. Was im Programm steckt, sagt der Veranstalter.",
    audience: "schueler",
    topic: "bewerbung",
    sourceUrl: johannaBefore,
    sourceLabel: "Folge: Johanna vor dem Start",
  },
  {
    id: "ort",
    question: "Wo findet die Beratung statt?",
    answer:
      "Im Büro in Dresden, Blasewitzer Straße 41, oder online. Montag bis Freitag 10 bis 20 Uhr, Samstag 9:30 bis 16 Uhr. Kostenfrei und nur mit Termin.",
    tip: "Kommt innerhalb von zwei Werktagen kein Rückruf, kurz selbst anrufen.",
    audience: "alle",
    topic: "bewerbung",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite und Kontaktangaben",
  },
  {
    id: "abbruch",
    question: "Was, wenn das Jahr abgebrochen werden soll?",
    answer:
      "Einen Ablauf für den Abbruch des Classic-Jahres enthalten die geprüften Videobeschreibungen und die Schüleraustausch-Seite nicht. Beschrieben ist nur der Weg bei Problemen in der Familie: Gespräch, Mentorin, Wechsel als letzte Option. Das Formular hat das Thema Abbruch für genau dieses Gespräch.",
    tip: "Abbruch und Gastfamilienwechsel sind auf den Seiten nicht dasselbe.",
    audience: "eltern",
    topic: "eltern-aengste",
    sourceUrl: site,
    sourceLabel: "Schüleraustausch-Seite",
  },
];
