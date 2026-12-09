const sections = [
  {
    title: "Das Konzept",
    paragraphs: [
      "USA Classic ist der empfohlene Weg, solange die Schule noch läuft: High School und eine Gastfamilie, die ohne Bezahlung aufnimmt. Schulgebühren verlangt dieses Modell nicht.",
      "Nach dem Abitur führt die Beratung ins Auslandsjahr. Das ist ein anderer Weg, kein zweites Schulprogramm.",
    ],
  },
  {
    title: "Die Gastfamilie",
    paragraphs: [
      "Die Familie gilt als wichtiger als der Ort. Einen Wunsch könnt ihr nennen, ein Anspruch ist das nicht.",
      "Familien kommen über Schulen, Vereine oder Gemeinden und werden geprüft. Mit gültigem Vertrag gibt es eine Gastfamilie. Wann sie feststeht, ist nicht veröffentlicht.",
    ],
  },
  {
    title: "Die High School",
    paragraphs: [
      "Vor Ort stellt das Kind den Stundenplan selbst zusammen, auch mit berufsorientierten Fächern.",
      "Welches Angebot die konkrete Schule hat, steht vorher nicht fest.",
    ],
  },
  {
    title: "Dauer und Alter",
    paragraphs: [
      "USA Classic richtet sich an Schülerinnen und Schüler von 15 bis 17 Jahren an einer weiterführenden Schule.",
      "Belegte Dauern sind 4 bis 8 Wochen, ein Term, ein Semester oder ein Schuljahr. Im Gespräch mit der Schule kommen auch 1, 3, 5 oder 10 Monate vor.",
      "Für die USA sind mindestens drei Jahre Englisch genannt. Bei den Noten zählen Ausdauer und Lernwille.",
    ],
  },
  {
    title: "Die Regionswahl",
    paragraphs: [
      "Eine Region lässt sich oft nennen. Eine Garantie dafür gibt die Seite nicht.",
      "Liegt dort keine Familie, wird im Land platziert. Select heißt Wunschschule und damit die Region.",
    ],
  },
  {
    title: "Nach dem Abitur",
    paragraphs: [
      "Das Auslandsjahr dauert 1, 3, 6 oder 12 Monate. Wege sind Work & Travel, Freiwilligenarbeit, ein Praktikum oder eine Sprachreise.",
      "Nach der Rückkehr bleibt bildungsdoc ansprechbar. Au Pair ist kein Angebot.",
    ],
  },
  {
    title: "Im Gespräch",
    paragraphs: [
      "Die Beratung setzt keine zusätzliche Servicegebühr auf. Gezahlt wird an den Veranstalter.",
      "Was ein Ablauf im Einzelnen bedeutet, etwa Visum, Noten oder ein Wechsel, klären wir persönlich und schreiben es hier nicht als festen Prozess.",
    ],
  },
];

export function ProgramGuide() {
  return (
    <section className="mx-auto mt-10 max-w-3xl text-[#111111]" aria-labelledby="ratgeber">
      <h2 id="ratgeber" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl">
        USA Classic und Auslandsjahr
      </h2>
      <p className="mt-3 text-sm leading-snug sm:text-base">
        Was auf der Seite belegt ist, in kurzen Abschnitten. Offen bleibt, was nur das Gespräch klären kann.
      </p>
      <div className="mt-6 space-y-6">
        {sections.map((section) => (
          <article key={section.title} className="rounded-3xl border border-[#E5E5E5] bg-white p-5 shadow-sm">
            <h3 className="text-lg font-medium">{section.title}</h3>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="mt-2 text-sm leading-relaxed">
                {paragraph}
              </p>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}
