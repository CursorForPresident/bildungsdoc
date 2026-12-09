import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { PageFrame } from "@/components/page-frame";
import { ProgramGuide } from "@/components/program-guide";
import { UsaClassicDesk } from "@/components/usa-classic-desk";
import { faqs } from "@/lib/faqs100";
import { brand } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Ausland. Persönlichkeit. Zukunft.",
  description: "USA Classic und Auslandsjahr: Programm, Ratgeber und Fragen. Beratung in Dresden oder online.",
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: `${item.answer} ${item.praxis}` },
  })),
};

export default async function UsaClassicPage({
  searchParams,
}: {
  searchParams: Promise<{ frage?: string }>;
}) {
  const { frage } = await searchParams;
  const item = faqs.find((entry) => String(entry.n) === frage);
  const message = item
    ? `Ich möchte diese Frage im Gespräch klären: ${item.question}`
    : "Ich möchte ein kostenfreies Beratungsgespräch, in Dresden oder online.";

  return (
    <PageFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="section-wrap min-w-0 py-10 text-[#111111] sm:py-14">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs leading-relaxed tracking-[0.14em] text-[#525252]">
            BILDUNGSDOC® INSIDERWISSEN · FRAGEN & PERSPEKTIVEN
          </p>
          <h1 className="mt-3 text-balance font-display text-[clamp(2.35rem,8vw,4.75rem)] font-medium leading-[1.02] tracking-[-0.03em]">
            Ausland. Persönlichkeit. Zukunft.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-snug sm:text-base">
            Ehrliche Antworten und Orientierung für Schüler, Abiturienten und Eltern.
          </p>
        </header>

        <ProgramGuide />
        <UsaClassicDesk />

        <section className="mx-auto mt-8 max-w-3xl rounded-3xl border border-[#E5E5E5] bg-[#F4F4F6] px-5 py-10 text-center shadow-sm sm:px-10 sm:py-14">
          <h2 className="font-display text-[clamp(2rem,6vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.03em]">
            Ausland. Persönlichkeit. Zukunft.
          </h2>
          <p className="mt-3 text-sm leading-snug sm:text-base">Dresden oder online.</p>
          <a
            href="#beratung"
            className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#111111] bg-[#111111] px-5 text-sm font-medium text-white shadow-sm transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            {brand.ctaShort}
            <ArrowRight className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-1" aria-hidden />
          </a>
        </section>

        <section id="beratung" className="mx-auto mt-6 max-w-xl scroll-mt-28 rounded-3xl border border-[#E5E5E5] p-4 shadow-sm" aria-labelledby="gespraech">
          <h2 id="gespraech" className="text-lg font-medium leading-snug">
            Kostenfreies Beratungsgespräch anfragen – in Dresden oder online.
          </h2>
          <div className="mt-3">
            <ContactForm key={message} defaultTopic="Ausland" defaultMessage={message} notice="" />
          </div>
        </section>
      </div>
    </PageFrame>
  );
}
