import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageFrame } from "@/components/page-frame";
import { ProcessList } from "@/components/process-list";
import { UsaClassicQa } from "@/components/usa-classic-qa";
import { UsaClassicTabs } from "@/components/usa-classic-tabs";
import { FlowButton } from "@/components/ui/flow-button";
import { brand } from "@/lib/site-content";
import {
  classicCompare,
  parentConcerns,
  schueleraustauschUrl,
  usaClassicFacts,
  usaClassicPills,
} from "@/lib/usa-classic";

export const metadata: Metadata = {
  title: "USA Classic: High School Year",
  description:
    "USA Classic bei bildungsdoc: High School Year, 13.650 € fürs komplette Jahr plus Visum und Taschengeld, Gastfamilie ohne Bezahlung. Beratung in Dresden oder online.",
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: usaClassicFacts.map((fact) => ({
    "@type": "Question",
    name: fact.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: `${fact.answer} Tipp: ${fact.tip}`,
    },
  })),
};

function Bridge({ text }: { text: string }) {
  return (
    <div className="mt-8 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">{text}</p>
      <FlowButton href="#beratung" text={brand.ctaShort} className="w-full sm:w-auto" />
    </div>
  );
}

export default function UsaClassicPage() {
  return (
    <PageFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="min-w-0 break-words">
      <section className="section-wrap section-space">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Schüleraustausch · USA</p>
        <h1 className="mt-4 max-w-[14ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
          USA Classic: High School Year in den USA.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed">
          Der Bestseller auf der Schüleraustausch-Seite: ein High-School-Jahr, Gastfamilie ohne Bezahlung, Beratung in Dresden oder online.
        </p>
        <ul className="mt-8 flex flex-wrap gap-2">
          {usaClassicPills.map((pill) => (
            <li key={pill.label} className="inline-flex min-h-11 items-center rounded-full bg-secondary px-4 text-sm">
              <span className="text-muted-foreground">{pill.label}</span>
              <span className="mx-2" aria-hidden>
                ·
              </span>
              {pill.value}
            </li>
          ))}
        </ul>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          13.650 € gelten für ein komplettes Jahr, plus Visum und Taschengeld. So steht es auf der Schüleraustausch-Seite, nicht als Festpreis inklusive allem.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <FlowButton href="#beratung" text={brand.ctaShort} className="w-full sm:w-auto" />
          <a href="#fragen" className="btn btn-ghost w-full border border-border sm:w-auto">
            Fragen ansehen
          </a>
        </div>
        <Bridge text="Was davon zu dir und deiner Familie passt, klären wir im Gespräch. Ohne Zeitdruck." />
      </section>

      <section className="section-wrap section-space border-t border-border" aria-labelledby="fuer-wen">
        <h2 id="fuer-wen" className="max-w-[16ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.03em]">
          Für Schüler und für Eltern.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Schüler fragen nach Schule, Freunden und dem Jahr. Eltern fragen nach Betreuung, Prüfung und Geld. Beides steht so auf der Schüleraustausch-Seite.
        </p>
        <div className="mt-8">
          <UsaClassicTabs />
        </div>
        <Bridge text="Die vier Karten sind der Rahmen. Die passende Variante für eure Klasse und euer Budget besprechen wir persönlich." />
      </section>

      <section className="section-wrap section-space border-t border-border" aria-labelledby="vergleich">
        <h2 id="vergleich" className="max-w-[18ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.03em]">
          Classic und Regionenwahl.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Drei Punkte, nur soweit die Schüleraustausch-Seite sie stützt. Eine Folgen-Tabelle mit garantierten Unterschieden gibt es dort nicht.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {classicCompare.map((item) => (
            <article key={item.title} className="rounded-3xl bg-secondary p-5">
              <h3 className="text-lg font-medium leading-snug">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-foreground/75">{item.text}</p>
            </article>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Belegt auf der{" "}
          <a href={schueleraustauschUrl} className="underline">
            Schüleraustausch-Seite
          </a>
          . 5/6 und 10/11 Monate nennt sie nicht.
        </p>
        <Bridge text="Ob Aufpreis-Region oder Select, entscheiden wir nach eurer Priorität: Familie oder Ort." />
      </section>

      <section className="section-wrap section-space border-t border-border" aria-labelledby="eltern">
        <h2 id="eltern" className="max-w-[16ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.03em]">
          Was Eltern vorher wissen.
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {parentConcerns.map((item) => (
            <article key={item.title} className="rounded-3xl bg-secondary p-5">
              <h3 className="text-lg font-medium leading-snug">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-foreground/75">{item.text}</p>
            </article>
          ))}
        </div>
        <Bridge text="Sicherheit, Wechsel, Geld und die Schule zu Hause lassen sich nur an eurem Fall festmachen." />
      </section>

      <section id="fragen" className="section-wrap section-space border-t border-border">
        <h2 className="max-w-[16ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.03em]">
          Fragen aus Folgen und Programmseite.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Zuerst sechs Fragen. Der Rest über Alle anzeigen. Jede Antwort bleibt bei dem, was Beschreibung, Titel oder die Schüleraustausch-Seite hergeben.
        </p>
        <div className="mt-8">
          <UsaClassicQa />
        </div>
        <Bridge text="Steht eine Antwort hier nicht, erfinden wir sie nicht. Dann gehört sie ins Gespräch." />
      </section>

      <section className="section-wrap section-space border-t border-border" aria-labelledby="ablauf">
        <h2 id="ablauf" className="max-w-[16ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.03em]">
          Dieselben fünf Schritte wie im Ablauf.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Kontakt, Termin in Dresden oder online, Finanzierung, Entscheidung zu Hause, dann der Veranstalter. USA Classic läuft durch genau diese Beratung.
        </p>
        <ProcessList />
        <Bridge text="Der fünfte Schritt ist der Veranstalter. Vorher bleibt Zeit, nein zu sagen." />
      </section>

      <section id="beratung" className="section-wrap section-space border-t border-border">
        <h2 className="max-w-[16ch] font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.05] tracking-[-0.03em]">
          Termin zu USA Classic.
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Dasselbe Formular wie auf der Beratungsseite. Thema Ausland ist vorausgewählt. Schreibt dazu, dass es um USA Classic geht.
        </p>
        <div className="mt-8 max-w-xl rounded-3xl bg-secondary/60 p-4 min-[390px]:p-6">
          <ContactForm
            defaultTopic="Ausland"
            defaultMessage="Meine Fragen betreffen USA Classic."
            hint="Hinweis: Das Thema bleibt Ausland. In der Nachricht steht bereits USA Classic, damit wir die Anfrage zuordnen."
          />
        </div>
        <p className="mt-8 max-w-xl border-t border-border pt-6 text-sm leading-relaxed text-muted-foreground">
          Wenn sich kein E-Mail-Programm öffnet:{" "}
          <a href={brand.phoneHref} className="inline-flex min-h-11 items-center underline">
            {brand.phoneDisplay}
          </a>{" "}
          oder{" "}
          <a href={`mailto:${brand.email}`} className="inline-flex min-h-11 items-center underline">
            {brand.email}
          </a>
          .
        </p>
      </section>
      </div>
    </PageFrame>
  );
}
