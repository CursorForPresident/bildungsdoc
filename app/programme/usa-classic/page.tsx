import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageFrame } from "@/components/page-frame";
import { ProgramGrid, UsaClassicDesk } from "@/components/usa-classic-desk";
import { FlowButton } from "@/components/ui/flow-button";
import { adviceCards, knowledge } from "@/lib/knowledge-and-programs";
import { brand } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "USA Classic: Beratung zum High School Year",
  description:
    "USA Classic ist der empfohlene Weg im Schüleraustausch: High School, Gastfamilie ohne Bezahlung, Beratung in Dresden oder online. Kosten nur im Gespräch.",
};

const chips = ["15–17 Jahre", "Term, Semester oder Schuljahr", "Gastfamilie ohne Bezahlung", "Dresden oder online"];

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: knowledge.map((fact) => ({
    "@type": "Question",
    name: fact.question,
    acceptedAnswer: { "@type": "Answer", text: `${fact.answer} ${fact.bullets.join(" ")}` },
  })),
};

export default async function UsaClassicPage({
  searchParams,
}: {
  searchParams: Promise<{ programm?: string }>;
}) {
  const { programm } = await searchParams;
  const card = adviceCards.find((item) => item.id === programm);
  const message = card ? `Beratung zu ${card.title}.` : "Beratung zu USA Classic.";

  return (
    <PageFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="section-wrap min-w-0 break-words py-8 text-[#111111]">
        <section>
          <p className="text-xs uppercase tracking-[0.16em] text-[#525252]">Schüleraustausch</p>
          <h1 className="mt-2 max-w-[18ch] text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl">
            USA Classic, der empfohlene Weg.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-snug">
            High School, Gastfamilie ohne Bezahlung. Beträge nur im Termin.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip} className="inline-flex min-h-11 items-center rounded-full border border-[#D4D4D4] px-3 text-sm">
                {chip}
              </li>
            ))}
          </ul>
          <FlowButton href="#beratung" text={brand.ctaShort} className="mt-4 w-full sm:w-auto" />
        </section>

        <section className="mt-6 border-t border-[#E5E5E5] pt-6" aria-labelledby="wissen">
          <h2 id="wissen" className="text-xl font-medium">Fragen, Suche, Filter</h2>
          <div className="mt-3">
            <UsaClassicDesk />
          </div>
        </section>

        <section className="mt-6 border-t border-[#E5E5E5] pt-6" aria-labelledby="wege">
          <h2 id="wege" className="text-xl font-medium">Programme, ohne Beträge</h2>
          <p className="mt-2 max-w-xl text-sm leading-snug text-[#525252]">USA Classic ist markiert. Jede Karte öffnet das Formular mit dem Thema.</p>
          <ProgramGrid />
          <div id="beratung" className="mt-4 max-w-xl rounded-xl border border-[#E5E5E5] p-3 sm:p-4">
            <h2 className="text-lg font-medium">Termin</h2>
            <p className="mt-1 text-sm leading-snug">Thema Ausland. Die Nachricht nennt das Programm.</p>
            <div className="mt-3">
              <ContactForm
                key={message}
                defaultTopic="Ausland"
                defaultMessage={message}
                notice="Daten nur für die Betreuung. Es öffnet sich Ihr E-Mail-Programm."
              />
            </div>
          </div>
        </section>
      </div>
    </PageFrame>
  );
}
