import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageFrame } from "@/components/page-frame";
import { ProgramInquiry } from "@/components/program-inquiry";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { SiteImage } from "@/components/site-image";
import { UsaClassicFaq } from "@/components/usa-classic-faq";
import { UsaClassicFit } from "@/components/usa-classic-fit";
import { faqs } from "@/lib/faqs100";
import { photos } from "@/lib/photos";

export const metadata: Metadata = {
  title: "USA Classic – Dein High-School-Jahr in den USA.",
  description:
    "High School und Gastfamilie für 15- bis 17-Jährige. Term, Semester oder Schuljahr. Beratung in Dresden oder online.",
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

const button =
  "group inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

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
  "15 bis 17 Jahre an einer weiterführenden Schule.",
  "Schulbesuch: bei G8 nach der 9. und 10. Klasse, bei G9 nach der 10. und 11., an Ober- und Realschule nach der 10.",
  "Mindestens drei Jahre Englisch, kein Einserschnitt. Offenheit zählt mit.",
  "Ein Visum gehört zur Vorbereitung. Ob die Berechtigung vorliegt, klärt der Termin, ohne Betrag und ohne Schrittplan.",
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
      <article className="section-wrap min-w-0 py-8 text-[#111111] sm:py-12">
        <RevealGroup>
          <RevealItem index={0}>
        <header className="grid items-center gap-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]">
          <div className="group overflow-hidden rounded-3xl border border-[#E5E5E5]">
            <div className="h-20 sm:h-28 lg:h-36">
              <SiteImage className="card-media" photo={photos.schoolBus} priority sizes="(max-width: 640px) 100vw, 224px" />
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-xs tracking-[0.14em] text-[#525252]">SCHÜLERAUSTAUSCH · HIGH SCHOOL USA</p>
            <h1 className="mt-3 max-w-4xl text-balance font-display text-[clamp(2.2rem,7vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.03em]">
              USA Classic – Dein High-School-Jahr in den USA.
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed sm:text-base">
              Du verbringst das Jahr an einer High School und in einer Gastfamilie, die ohne Bezahlung aufnimmt. Die Familie zählt mehr als der Ort, die Beratung machst du in Dresden oder online.
            </p>
          </div>
        </header>
          </RevealItem>
        </RevealGroup>

        <div id="programm" className="scroll-mt-28">
          <RevealGroup className="mt-8">
            <RevealItem index={0}>
              <section className="grid items-center gap-6 lg:grid-cols-2">
                <div className="group overflow-hidden rounded-3xl border border-[#E5E5E5]">
                  <div className="aspect-[4/3]">
                    <SiteImage className="card-media" photo={photos.familyDinner} sizes="(max-width: 1024px) 100vw, 50vw" />
                  </div>
                </div>
                <div>
                  <h2 className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">Das Classic-Prinzip</h2>
                  <p className="mt-3 text-sm leading-relaxed">
                    USA Classic ist der Weg, solange die Schule noch läuft. Die Gastfamilie nimmt ohne Bezahlung auf, Schulgebühren verlangt dieses Modell nicht.
                  </p>
                  <p className="mt-3 text-sm leading-relaxed">
                    Eine Region lässt sich oft nennen, eine Garantie gibt es nicht. Liegt dort keine Familie, wird im Land platziert. Select heißt Wunschschule und damit die Region.
                  </p>
                </div>
              </section>
            </RevealItem>
          </RevealGroup>
        </div>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-labelledby="classic-zeit">
              <h2 id="classic-zeit" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">
                Der Zeitstrahl
              </h2>
              <ol className="mt-6 space-y-4 border-l border-[#E5E5E5] pl-5">
                {phases.map((phase) => (
                  <li key={phase.when} className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
                    <p className="text-xs tracking-[0.12em] text-[#525252]">{phase.when}</p>
                    <h3 className="mt-2 text-lg font-medium">{phase.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed">{phase.text}</p>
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

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="#beratung" className={`${button} border border-[#111111] bg-[#111111] text-white`}>
            Erstgespräch
            <ArrowRight className={arrow} aria-hidden />
          </Link>
          <a href="#programm" className={`${button} border border-[#E5E5E5] bg-white text-[#111111]`}>
            Programm entdecken
          </a>
        </div>

        <RevealGroup>
          <RevealItem index={0}>
        <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {facts.map((fact) => (
            <li key={fact.label} className="rounded-3xl border border-[#E5E5E5] p-4 shadow-sm">
              <p className="text-xs tracking-[0.12em] text-[#525252]">{fact.label}</p>
              <p className="mt-2 text-sm font-medium leading-snug">{fact.value}</p>
            </li>
          ))}
        </ul>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-labelledby="classic-vergleich">
              <h2 id="classic-vergleich" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">
                Voraussetzungen und Umfang
              </h2>
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
                  <h3 className="text-lg font-medium">Voraussetzungen</h3>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                    {requirements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
                <div className="grid gap-4">
                  <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
                    <h3 className="text-lg font-medium">Abgedeckt</h3>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                      {covered.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                  <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
                    <h3 className="text-lg font-medium">Individuell</h3>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed">
                      {individual.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                </div>
              </div>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup className="mt-14 space-y-12">
          <RevealItem index={0}>
          <section className="grid items-center gap-6 lg:grid-cols-2">
            <div className="group overflow-hidden rounded-3xl border border-[#E5E5E5] lg:order-2">
              <div className="aspect-[4/3]">
                <SiteImage className="card-media" photo={photos.schoolGym} sizes="(max-width: 1024px) 100vw, 50vw" />
              </div>
            </div>
            <div className="lg:order-1">
              <h2 className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">Die High School</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Vor Ort stellst du den Stundenplan selbst zusammen, auch mit berufsorientierten Fächern. Das Angebot der konkreten Schule steht vorher nicht fest.
              </p>
              <p className="mt-3 text-sm leading-relaxed">
                Belegte Dauern sind 4 bis 8 Wochen, ein Term, ein Semester oder ein Schuljahr. Für die USA sind mindestens drei Jahre Englisch genannt. Bei den Noten zählen Ausdauer und Lernwille.
              </p>
            </div>
          </section>
          </RevealItem>
          <RevealItem index={1}>
          <section className="grid items-center gap-6 lg:grid-cols-2">
            <div className="group overflow-hidden rounded-3xl border border-[#E5E5E5]">
              <div className="aspect-[4/3]">
                <SiteImage className="card-media" photo={photos.suitcase} sizes="(max-width: 1024px) 100vw, 50vw" />
              </div>
            </div>
            <div>
              <h2 className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">Sicherheit</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Gastfamilien werden geprüft. Am Flughafen sind Gastfamilie und Mentorin beschrieben. Die Mentorin bleibt die erste Ansprechperson.
              </p>
              <p className="mt-3 text-sm leading-relaxed">
                Für den Schüleraustausch ist eine Hotline rund um die Uhr genannt, dazu Kranken-, Unfall- und Haftpflichtschutz. Einen eigenen Ablauf für Krankheit oder Unfall veröffentlicht die Seite nicht.
              </p>
            </div>
          </section>
          </RevealItem>
          </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
        <section className="mt-14" aria-label="Drei Orientierungskarten">
          <div className="grid gap-4 md:grid-cols-3">
            <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
              <h2 className="text-lg font-medium">Persönlichkeit</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Der Aufenthalt trainiert Selbstständigkeit, Mut, Kommunikation und Problemlösung im Alltag. Das ist kein Kurs mit Abschluss und keine festgelegte Veränderung.
              </p>
            </article>
            <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
              <h2 className="text-lg font-medium">Schulanerkennung</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Ob Noten anerkannt werden, hängt von Bundesland, Schulform und Leistung ab. Eine Umrechnung ist nicht veröffentlicht. Sprich vor der Bewerbung mit der Schule.
              </p>
            </article>
            <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
              <h2 className="text-lg font-medium">Heimweh</h2>
              <p className="mt-3 text-sm leading-relaxed">
                Bei Heimweh ist die Mentorin der beschriebene Weg, danach die Hotline. Wie oft ihr telefoniert, steht nicht fest und gehört ins Gespräch.
              </p>
            </article>
          </div>
        </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
            <section className="mt-14" aria-label="Drei Orientierungskarten für Eltern">
              <div className="grid gap-4 md:grid-cols-3">
                <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
                  <h2 className="text-lg font-medium">Sicherheit für Eltern</h2>
                  <p className="mt-3 text-sm leading-relaxed">
                    Für Eltern stehen Sicherheit, Betreuung im Gastland und geprüfte Gastfamilien im Vordergrund. Beschrieben sind die Mentorin, eine Hotline rund um die Uhr und Kranken-, Unfall- und Haftpflichtschutz. Eine Garantie darüber hinaus spricht die Seite nicht aus.
                  </p>
                </article>
                <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
                  <h2 className="text-lg font-medium">Hilfe, wenn etwas hakt</h2>
                  <p className="mt-3 text-sm leading-relaxed">
                    Die Mentorin ist die erste Ansprechperson, dazu monatliche Sprechtage oder Treffen, die Hotline und die Betreuung in Deutschland. Bei Heimweh ist die Mentorin der beschriebene Weg.
                  </p>
                </article>
                <article className="rounded-3xl border border-[#E5E5E5] p-5 shadow-sm">
                  <h2 className="text-lg font-medium">Nach der Rückkehr</h2>
                  <p className="mt-3 text-sm leading-relaxed">
                    Die Seite rechnet mit mehr Selbstständigkeit und einem klareren Blick, ohne eine bestimmte Veränderung zuzusagen. Wie es schulisch weitergeht, hängt von Bundesland, Schulform und Leistung ab. Nach einem Auslandsjahr nach dem Abi bleibt bildungsdoc ansprechbar.
                  </p>
                </article>
              </div>
            </section>
          </RevealItem>
        </RevealGroup>

        <RevealGroup>
          <RevealItem index={0}>
        <section className="mx-auto mt-14 max-w-3xl rounded-3xl border border-[#E5E5E5] bg-[#F4F4F6] px-5 py-10 text-center shadow-sm sm:px-10 sm:py-14">
          <h2 className="text-balance font-display text-[clamp(2rem,6vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.03em]">
            Bereit für den nächsten Schritt?
          </h2>
          <p className="mt-3 text-sm leading-snug sm:text-base">Erstgespräch in Dresden oder online.</p>
          <Link href="#beratung" className={`${button} mt-6 border border-[#111111] bg-[#111111] text-white`}>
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
