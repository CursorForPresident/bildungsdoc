import type { Metadata } from "next";
import Link from "next/link";
import { Fold } from "@/components/fold";
import { PageFrame } from "@/components/page-frame";
import { brand, faq, faqIntro } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Häufige Fragen zur Auslandsberatung Dresden und Mitteldeutschland.",
};

const lead = "Ein Auslandsjahr im Lebenslauf ist ein Türöffner zu einer Welt voller Möglichkeiten.";

export default function FaqPage() {
  const remainder = faqIntro.paragraphs[0].slice(lead.length).trim();

  return (
    <PageFrame>
      <div className="section-wrap section-space">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">FAQ</p>
        <h1 className="mt-4 max-w-[16ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
          Fragen zur Auslandsberatung.
        </h1>
        <h2 className="mt-10 text-2xl font-medium">{faqIntro.title}</h2>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed">{lead}</p>
        <div className="max-w-3xl border-b border-border">
          <Fold title="Warum das im Lebenslauf zählt">
            <div className="space-y-4 leading-relaxed text-foreground/80">
              <p>{remainder}</p>
              {faqIntro.paragraphs.slice(1).map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>
          </Fold>
        </div>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {faq.map((item) => (
            <Fold key={item.question} title={item.question}>
              <p className="max-w-3xl leading-relaxed text-foreground/75">{item.answer}</p>
            </Fold>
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
