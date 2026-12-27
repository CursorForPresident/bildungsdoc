import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EditableImage } from "@/components/cms/editable-image";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { ProgramInquiry } from "@/components/program-inquiry";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { UsaClassicFaq } from "@/components/usa-classic-faq";
import { UsaClassicFit } from "@/components/usa-classic-fit";
import { faqs } from "@/lib/faqs100";
import { photos } from "@/lib/photos";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "USA Classic – Dein High-School-Jahr in den USA.",
  description:
    "High School und Gastfamilie für 15- bis 17-Jährige. Term, Semester oder Schuljahr. Beratung in Dresden oder online.",
  alternates: { canonical: "/programme/usa-classic" },
  openGraph: {
    title: "USA Classic – Dein High-School-Jahr in den USA.",
    description: "High School und Gastfamilie für 15- bis 17-Jährige. Beratung in Dresden oder online.",
    url: "/programme/usa-classic",
  },
};

const shown = [1, 2, 4, 10, 11, 12, 14, 15, 21, 22, 25, 26, 30, 41, 44, 47, 65, 89, 90];

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs
    .filter((item) => shown.includes(item.n))
    .map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: `${item.answer} ${item.praxis}` },
    })),
};

const facts = [
  { label: "Alter", value: "15–17 Jahre" },
  { label: "Dauer", value: "Term, Semester oder Schuljahr" },
  { label: "Ort", value: "Landesweit wählt die Gastfamilie" },
  { label: "Beratung", value: "Dresden & online, Hotline rund um die Uhr" },
];

const arrow =
  "size-4 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0";

const phases = [
  {
    when: "12–18 Monate",
    title: "Gespräch und Schule",
    text: "Empfohlen sind 12 bis 18 Monate vorher. Die Beratung ist in Dresden oder online und nur mit Termin. Die Schule sollte vorher einbezogen werden. Entschieden wird zu Hause, ohne Zeitdruck.",
  },
  {
    when: "6–12 Monate",
    title: "Weg und Auswahl",
    text: "Später als 12 bis 18 Monate gibt es weniger Auswahl. Einen veröffentlichten Zwischenplan für dieses Fenster gibt die Seite nicht. Der passende Monat hängt von Schule, Freistellung und Programm ab.",
  },
  {
    when: "3–6 Monate",
    title: "Platzierung, High School, Visum-Unterlagen",
    text: "Mit gültigem Vertrag gibt es eine Gastfamilie, der Zeitpunkt steht nicht fest. Die High School folgt der Platzierung, das konkrete Kursangebot steht vorher nicht fest. Die Visum-Unterlagen, oft zum J-1, gehören in die Vorbereitung. Einen Behördenablauf veröffentlicht die Seite nicht.",
  },
  {
    when: "1–3 Monate",
    title: "Workshop und Abflug",
    text: "Ein Vorbereitungskurs mit festem Inhalt steht nicht auf der Seite. Am Flughafen sind Gastfamilie und Mentorin beschrieben. Wer den Flug bucht, klärt der Termin.",
  },
];

const requirements = [
  { label: "Alter", text: "15 bis 17 Jahre während des Aufenthalts." },
  {
    label: "Schulbesuch",
    text: "Weiterführende Schule. Bei G8 nach der 9. und 10. Klasse, bei G9 nach der 10. und 11., an Ober- und Realschule nach der 10.",
  },
  { label: "Sprachkenntnisse", text: "Mindestens drei Jahre Englisch. Ein Einserschnitt ist nicht verlangt." },
  {
    label: "J-1-Visum",
    text: "Der Aufenthalt liegt im Rahmen eines J-1-Visums. Ob die Berechtigung vorliegt, klärt der Termin, ohne Betrag und ohne Schrittplan.",
  },
  { label: "Offenheit", text: "Offenheit für Gastfamilie, Schule und Alltag zählt mit." },
];

const covered = [
  "Platzierung im Land. Eine Region lässt sich oft nennen, eine Garantie gibt es nicht.",
  "Gastfamilie ohne Bezahlung, geprüft über Schule, Verein oder Gemeinde.",
  "High School. Schulgebühren verlangt dieses Modell nicht.",
  "Betreuung durch die Mentorin, monatliche Sprechtage und eine Hotline rund um die Uhr.",
  "Kranken-, Unfall- und Haftpflichtschutz.",
  "Visum-Unterlagen über den Veranstalter. Was ihr selbst einreicht, steht nicht fest.",
];

const individual = [
  "Flüge. Wer sie bucht, ist nicht veröffentlicht.",
  "Taschengeld. Eine Summe nennt die Seite nicht. Das Kindergeld läuft weiter.",
  "Sport-Extras. Ein Verein oder ein Kurs ist keine Zusage und hängt von Ort und Familie ab.",
];

export default function UsaClassicPage() {
  return (
    <PageFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <article className="section-wrap min-w-0 py-8 text-foreground sm:py-12">
        <RevealGroup>
          <RevealItem index={0}>
        <header className="grid items-center gap-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]">
          <div className="group overflow-hidden rounded-3xl border border-border">
            <div className="h-20 sm:h-28 lg:h-36">
              <EditableImage
                cmsKey="usaClassic.heroImage"
                photo={photos.schoolBus}
                label="USA Classic Kopfbild"
                priority
                sizes="(max-width: 640px) 100vw, 224px"
                className="card-media"
              />
            </div>
          </div>
          <div className="min-w-0">
            <EditableText
              cmsKey="usaClassic.kicker"
              value="SCHÜLERAUSTAUSCH · HIGH SCHOOL USA"
              label="USA Classic Kicker"
              as="p"
              className="text-xs tracking-[0.14em] text-muted-foreground"
            />
            <EditableText
              cmsKey="usaClassic.title"
              value="USA Classic – Dein High-School-Jahr in den USA."
              label="USA Classic Titel"
              as="h1"
              multiline
              className="mt-3 max-w-4xl text-balance font-display text-[clamp(2.2rem,7vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.03em]"
            />
            <EditableText
              cmsKey="usaClassic.lead"
              value="Du verbringst das Jahr an einer High School und in einer Gastfamilie, die ohne Bezahlung aufnimmt. Die Familie zählt mehr als der Ort, die Beratung machst du in Dresden oder online."
              label="USA Classic Lead"
              as="p"
              multiline
              className="mt-4 max-w-2xl text-sm leading-relaxed sm:text-base"
            />
          </div>
        </header>
          </RevealItem>
        </RevealGroup>

        <div id="programm" className="scroll-mt-28">
          <RevealGroup className="mt-8">
            <RevealItem index={0}>
              <section className="grid items-center gap-6 lg:grid-cols-2">
                <div className="group overflow-hidden rounded-3xl border border-border">
                  <div className="aspect-[4/3]">
                    <EditableImage
                      cmsKey="usaClassic.principleImage"
                      photo={photos.familyDinner}
                      label="Classic-Prinzip Bild"
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="card-media"
                    />
                  </div>
                </div>
                <div>
                  <EditableText
                    cmsKey="usaClassic.principle.title"
                    value="Das Classic-Prinzip"
                    label="Classic-Prinzip Titel"
                    as="h2"
                    className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]"
                  />
                  <EditableText
                    cmsKey="usaClassic.principle.p1"
                    value="USA Classic ist der Weg, solange die Schule noch läuft. Die Gastfamilie nimmt ohne Bezahlung auf, Schulgebühren verlangt dieses Modell nicht."
                    label="Classic-Prinzip Absatz 1"
                    as="p"
                    multiline
                    className="mt-3 text-sm leading-relaxed"
                  />
                  <EditableText
                    cmsKey="usaClassic.principle.p2"
                    value="Eine Region lässt sich oft nennen, eine Garantie gibt es nicht. Liegt dort keine Familie, wird im Land platziert. Select heißt Wunschschule und damit die Region."
                    label="Classic-Prinzip Absatz 2"
                    as="p"
                    multiline
                    className="mt-3 text-sm leading-relaxed"
                  />
                </div>
              </section>
            </RevealItem>
          </RevealGroup>
        </div>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-labelledby="classic-voraussetzungen">
              <EditableText
                cmsKey="usaClassic.requirementsTitle"
                value="Voraussetzungen"
                label="USA Classic Voraussetzungen"
                as="h2"
                className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]"
              />
              <ul className="mt-6 grid gap-4 md:grid-cols-2">
                {requirements.map((item, index) => (
                  <li key={item.label} className="rounded-3xl border border-border p-5 shadow-sm">
                    <EditableText
                      cmsKey={`usaClassic.requirements.${index}.label`}
                      value={item.label}
                      label={`Voraussetzung ${index + 1} Label`}
                      as="h3"
                      className="text-lg font-medium"
                    />
                    <EditableText
                      cmsKey={`usaClassic.requirements.${index}.text`}
                      value={item.text}
                      label={`Voraussetzung ${index + 1} Text`}
                      as="p"
                      multiline
                      className="mt-2 text-sm leading-relaxed"
                    />
                  </li>
                ))}
              </ul>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className="mt-14">
          <RevealItem index={0}>
            <section className="grid items-center gap-6 lg:grid-cols-2">
              <div className="group overflow-hidden rounded-3xl border border-border lg:order-2">
                <div className="aspect-[4/3]">
                  <EditableImage
                    cmsKey="usaClassic.highSchoolImage"
                    photo={photos.schoolGym}
                    label="High School Bild"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="card-media"
                  />
                </div>
              </div>
              <div className="lg:order-1">
                <EditableText
                  cmsKey="usaClassic.highSchool.title"
                  value="Die High School"
                  label="High School Titel"
                  as="h2"
                  className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]"
                />
                <EditableText
                  cmsKey="usaClassic.highSchool.p1"
                  value="Vor Ort stellst du den Stundenplan selbst zusammen, auch mit berufsorientierten Fächern. Das Angebot der konkreten Schule steht vorher nicht fest."
                  label="High School Absatz 1"
                  as="p"
                  multiline
                  className="mt-3 text-sm leading-relaxed"
                />
                <EditableText
                  cmsKey="usaClassic.highSchool.p2"
                  value="Belegte Dauern sind 4 bis 8 Wochen, ein Term, ein Semester oder ein Schuljahr. Für die USA sind mindestens drei Jahre Englisch genannt. Bei den Noten zählen Ausdauer und Lernwille."
                  label="High School Absatz 2"
                  as="p"
                  multiline
                  className="mt-3 text-sm leading-relaxed"
                />
              </div>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-labelledby="classic-vergleich">
              <EditableText
                cmsKey="usaClassic.scopeTitle"
                value="Umfang"
                label="Umfang Titel"
                as="h2"
                className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]"
              />
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <article className="rounded-3xl border border-border p-5 shadow-sm">
                  <EditableText
                    cmsKey="usaClassic.coveredTitle"
                    value="Abgedeckt"
                    label="Abgedeckt Titel"
                    as="h3"
                    className="text-lg font-medium"
                  />
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                    {covered.map((item, index) => (
                      <EditableText
                        key={`covered-${index}`}
                        cmsKey={`usaClassic.covered.${index}`}
                        value={item}
                        label={`Abgedeckt ${index + 1}`}
                        as="li"
                        multiline
                      />
                    ))}
                  </ul>
                </article>
                <article className="rounded-3xl border border-border p-5 shadow-sm">
                  <EditableText
                    cmsKey="usaClassic.individualTitle"
                    value="Individuell"
                    label="Individuell Titel"
                    as="h3"
                    className="text-lg font-medium"
                  />
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                    {individual.map((item, index) => (
                      <EditableText
                        key={`individual-${index}`}
                        cmsKey={`usaClassic.individual.${index}`}
                        value={item}
                        label={`Individuell ${index + 1}`}
                        as="li"
                        multiline
                      />
                    ))}
                  </ul>
                </article>
              </div>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-label="Der Zeitstrahl">
              <EditableText cmsKey="classic.timeline.title" value="Der Zeitstrahl" label="USA Classic Zeitstrahl" as="h2" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]" />
              <ol className="mt-6 space-y-4 border-l border-border pl-5">
                {phases.map((phase, index) => (
                  <li key={phase.when} className="rounded-3xl border border-border p-5 shadow-sm">
                    <EditableText cmsKey={`classic.phase.${index}.when`} value={phase.when} label={`Phase ${index + 1} Wann`} as="p" className="text-xs tracking-[0.12em] text-muted-foreground" />
                    <EditableText cmsKey={`classic.phase.${index}.title`} value={phase.title} label={`Phase ${index + 1} Titel`} as="h3" className="mt-2 text-lg font-medium" />
                    <EditableText cmsKey={`classic.phase.${index}.text`} value={phase.text} label={`Phase ${index + 1} Text`} as="p" multiline className="mt-2 text-sm leading-relaxed" />
                  </li>
                ))}
              </ol>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <UsaClassicFit />
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
        <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {facts.map((fact, index) => (
            <li key={fact.label} className="rounded-3xl border border-border p-4 shadow-sm">
              <EditableText
                cmsKey={`classic.fact.${index}.label`}
                value={fact.label}
                label={`USA Classic Fakt ${index + 1} Label`}
                as="p"
                className="text-xs tracking-[0.12em] text-muted-foreground"
              />
              <EditableText
                cmsKey={`classic.fact.${index}.value`}
                value={fact.value}
                label={`USA Classic Fakt ${index + 1} Wert`}
                as="p"
                className="mt-2 text-sm font-medium leading-snug"
              />
            </li>
          ))}
        </ul>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className="mt-14">
          <RevealItem index={0}>
          <section className="grid items-center gap-6 lg:grid-cols-2">
            <div className="group overflow-hidden rounded-3xl border border-border">
              <div className="aspect-[4/3]">
                <EditableImage cmsKey="classic.safety.image" photo={photos.suitcase} label="USA Classic Sicherheit Bild" sizes="(max-width: 1024px) 100vw, 50vw" className="card-media" />
              </div>
            </div>
            <div>
              <EditableText cmsKey="classic.safety.title" value="Gastfamilie und Sicherheit" label="USA Classic Sicherheit Titel" as="h2" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]" />
              <EditableText cmsKey="classic.safety.one" value="Gastfamilien werden geprüft. Am Flughafen sind Gastfamilie und Mentorin beschrieben. Die Mentorin bleibt die erste Ansprechperson." label="USA Classic Sicherheit 1" as="p" multiline className="mt-3 text-sm leading-relaxed" />
              <EditableText cmsKey="classic.safety.two" value="Für den Schüleraustausch ist eine Hotline rund um die Uhr genannt, dazu Kranken-, Unfall- und Haftpflichtschutz. Einen eigenen Ablauf für Krankheit oder Unfall veröffentlicht die Seite nicht." label="USA Classic Sicherheit 2" as="p" multiline className="mt-3 text-sm leading-relaxed" />
            </div>
          </section>
          </RevealItem>
          </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
        <section className="mt-14" aria-label="Drei Orientierungskarten">
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-3xl border border-border p-5 shadow-sm">
              <EditableText cmsKey="classic.card.person.title" value="Persönlichkeit" label="Karte Persönlichkeit Titel" as="h2" className="text-lg font-medium" />
              <EditableText cmsKey="classic.card.person.text" value="Der Aufenthalt trainiert Selbstständigkeit, Mut, Kommunikation und Problemlösung im Alltag. Das ist kein Kurs mit Abschluss und keine festgelegte Veränderung." label="Karte Persönlichkeit Text" as="p" multiline className="mt-3 text-sm leading-relaxed" />
            </article>
            <article className="rounded-3xl border border-border p-5 shadow-sm">
              <EditableText cmsKey="classic.card.school.title" value="Schulanerkennung" label="Karte Schule Titel" as="h2" className="text-lg font-medium" />
              <EditableText cmsKey="classic.card.school.text" value="Ob Noten anerkannt werden, hängt von Bundesland, Schulform und Leistung ab. Eine Umrechnung ist nicht veröffentlicht. Sprich vor der Bewerbung mit der Schule." label="Karte Schule Text" as="p" multiline className="mt-3 text-sm leading-relaxed" />
            </article>
            <article className="rounded-3xl border border-border p-5 shadow-sm">
              <EditableText cmsKey="classic.card.home.title" value="Heimweh" label="Karte Heimweh Titel" as="h2" className="text-lg font-medium" />
              <EditableText cmsKey="classic.card.home.text" value="Bei Heimweh ist die Mentorin der beschriebene Weg, danach die Hotline. Wie oft ihr telefoniert, steht nicht fest und gehört ins Gespräch." label="Karte Heimweh Text" as="p" multiline className="mt-3 text-sm leading-relaxed" />
            </article>
          </div>
        </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-label="Drei Orientierungskarten für Eltern">
              <div className="grid gap-4 md:grid-cols-3">
                <article className="rounded-3xl border border-border p-5 shadow-sm">
                  <EditableText cmsKey="classic.parent.safety.title" value="Sicherheit für Eltern" label="Eltern Sicherheit Titel" as="h2" className="text-lg font-medium" />
                  <EditableText cmsKey="classic.parent.safety.text" value="Für Eltern stehen Sicherheit, Betreuung im Gastland und geprüfte Gastfamilien im Vordergrund. Beschrieben sind die Mentorin, eine Hotline rund um die Uhr und Kranken-, Unfall- und Haftpflichtschutz. Eine Garantie darüber hinaus spricht die Seite nicht aus." label="Eltern Sicherheit Text" as="p" multiline className="mt-3 text-sm leading-relaxed" />
                </article>
                <article className="rounded-3xl border border-border p-5 shadow-sm">
                  <EditableText cmsKey="classic.parent.help.title" value="Hilfe, wenn etwas hakt" label="Eltern Hilfe Titel" as="h2" className="text-lg font-medium" />
                  <EditableText cmsKey="classic.parent.help.text" value="Die Mentorin ist die erste Ansprechperson, dazu monatliche Sprechtage oder Treffen, die Hotline und die Betreuung in Deutschland. Bei Heimweh ist die Mentorin der beschriebene Weg." label="Eltern Hilfe Text" as="p" multiline className="mt-3 text-sm leading-relaxed" />
                </article>
                <article className="rounded-3xl border border-border p-5 shadow-sm">
                  <EditableText cmsKey="classic.parent.return.title" value="Nach der Rückkehr" label="Eltern Rückkehr Titel" as="h2" className="text-lg font-medium" />
                  <EditableText cmsKey="classic.parent.return.text" value="Die Seite rechnet mit mehr Selbstständigkeit und einem klareren Blick, ohne eine bestimmte Veränderung zuzusagen. Wie es schulisch weitergeht, hängt von Bundesland, Schulform und Leistung ab. Nach einem Auslandsjahr nach dem Abi bleibt bildungsdoc ansprechbar." label="Eltern Rückkehr Text" as="p" multiline className="mt-3 text-sm leading-relaxed" />
                </article>
              </div>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
        <section className="mx-auto mt-14 max-w-3xl rounded-3xl border border-border bg-secondary px-5 py-10 text-center shadow-sm sm:px-10 sm:py-14">
          <EditableText cmsKey="classic.cta.title" value="Bereit für den nächsten Schritt?" label="USA Classic Abschluss Titel" as="h2" multiline className="text-balance font-display text-[clamp(2rem,6vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.03em]" />
          <EditableText cmsKey="classic.cta.text" value="Erstgespräch in Dresden oder online." label="USA Classic Abschluss Text" as="p" className="mt-3 text-sm leading-snug sm:text-base" />
          <Link href="#beratung" className="btn-glass mt-6">
            Erstgespräch
            <ArrowRight className={arrow} aria-hidden />
          </Link>
        </section>
          </RevealItem>
        </RevealGroup>
        <ProgramInquiry />
        <UsaClassicFaq />
      </article>
    </PageFrame>
  );
}
