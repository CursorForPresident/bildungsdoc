import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { brand, faq, faqIntro } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Häufige Fragen zur Auslandsberatung Dresden und Mitteldeutschland.",
};

export default function FaqPage() {
  return (
    <PageFrame>
      <div className="section-wrap py-12 md:py-16">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">FAQ</p>
        <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
          Fragen zur Auslandsberatung.
        </h1>
        <h2 className="mt-10 text-2xl font-medium">{faqIntro.title}</h2>
        {faqIntro.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 32)} className="mt-4 max-w-3xl leading-relaxed text-foreground/80">
            {paragraph}
          </p>
        ))}
        <div className="mt-10 divide-y divide-border border-y border-border">
          {faq.map((item) => (
            <details key={item.question} className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-lg font-medium">
                {item.question}
                <span aria-hidden className="group-open:rotate-45">+</span>
              </summary>
              <p className="max-w-3xl pb-5 leading-relaxed text-foreground/75">{item.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          Quelle der Fragen auf der Startseite: https://www.bildungsdoc.de/ · Essay: {faqIntro.sourceUrl}
        </p>
        <Link href="/beratung" className="btn btn-solid mt-8 w-full sm:w-auto">
          {brand.ctaShort}
        </Link>
      </div>
    </PageFrame>
  );
}
