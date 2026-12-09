import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageFrame } from "@/components/page-frame";
import { UsaClassicDesk } from "@/components/usa-classic-desk";
import { ArrowRight } from "lucide-react";
import { formMessages, insiderQuestions } from "@/lib/insider-desk";
import { brand } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Ausland. Persönlichkeit. Zukunft.",
  description:
    "Ehrliche Antworten und Orientierung für Schüler, Abiturienten und Eltern. Beratung in Dresden oder online.",
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: insiderQuestions.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: `${item.answer} ${item.bullets.join(" ")}` },
  })),
};

export default async function UsaClassicPage({
  searchParams,
}: {
  searchParams: Promise<{ frage?: string; programm?: string }>;
}) {
  const params = await searchParams;
  const key = params.frage || params.programm || "";
  const message = formMessages[key] ?? "Beratung zu Ausland, Persönlichkeit und Zukunft.";

  return (
    <PageFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="section-wrap min-w-0 break-words py-10 text-[#111111] sm:py-14">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs leading-relaxed tracking-[0.14em] text-[#525252]">
            BILDUNGSDOC® INSIDERWISSEN · FRAGEN & PERSPEKTIVEN
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.35rem,8vw,4.75rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#111111]">
            Ausland. Persönlichkeit. Zukunft.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-snug text-[#111111] sm:text-base">
            Ehrliche Antworten, wissenschaftliche Denkanstöße und echte Orientierung für Schüler, Abiturienten und Eltern.
          </p>
        </header>

        <UsaClassicDesk />

        <section className="mx-auto mt-8 max-w-3xl rounded-3xl border border-[#E5E5E5] bg-[#F4F4F6] px-5 py-10 text-center sm:px-10 sm:py-14">
          <h2 className="font-display text-[clamp(2rem,6vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.03em]">
            Ausland. Persönlichkeit. Zukunft.
          </h2>
          <p className="mt-3 text-sm leading-snug sm:text-base">Dresden oder online.</p>
          <a
            href="#beratung"
            className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#111111] bg-[#111111] px-5 text-sm font-medium text-white shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100"
          >
            {brand.ctaShort}
            <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden />
          </a>
        </section>

        <section id="beratung" className="mx-auto mt-6 max-w-xl scroll-mt-28 rounded-2xl border border-[#E5E5E5] p-3 sm:p-4" aria-labelledby="termin">
          <h2 id="termin" className="text-lg font-medium">Termin</h2>
          <p className="mt-1 text-sm leading-snug">Thema Ausland. Die Nachricht nennt den Anlass.</p>
          <div className="mt-3">
            <ContactForm
              key={message}
              defaultTopic="Ausland"
              defaultMessage={message}
              notice="Daten nur für die Betreuung. Es öffnet sich Ihr E-Mail-Programm."
            />
          </div>
        </section>
      </div>
    </PageFrame>
  );
}
