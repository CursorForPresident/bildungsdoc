import type { Metadata } from "next";
import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { FaqBoard } from "@/components/faq-board";
import { PageFrame } from "@/components/page-frame";
import { FlowButton } from "@/components/ui/flow-button";
import { readPublicFaqs } from "@/lib/faq-store";
import { faq, faqIntro } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Fragen von Eltern zu Sicherheit, Gastfamilie, Schule, Heimweh und Rückkehr.",
};

export default async function FaqPage() {
  const publicFaqs = await readPublicFaqs();
  return (
    <PageFrame>
      <div className="section-wrap min-w-0 py-10 text-foreground sm:py-14">
        <div className="hidden md:block">
          <EditableText cmsKey="faq.eyebrow" value="FAQ" label="FAQ Eyebrow" as="p" className="text-xs tracking-[0.14em] text-muted-foreground" />
          <EditableText cmsKey="faq.title" value={faqIntro.title} label="FAQ Titel" as="h1" multiline className="mt-3 max-w-[16ch] text-balance font-display text-[clamp(2.4rem,6vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.03em]" />
          <div className="mt-4 max-w-3xl space-y-3 text-sm leading-relaxed sm:text-base">
            {faqIntro.paragraphs.map((paragraph, index) => (
              <EditableText key={paragraph.slice(0, 24)} cmsKey={`faq.intro.${index}`} value={paragraph} label={`FAQ Einleitung ${index + 1}`} as="p" multiline />
            ))}
          </div>

          <section className="mt-12" aria-label="Erste Orientierung">
            <EditableText cmsKey="faq.shortTitle" value="Erste Orientierung" label="FAQ Kurzliste Titel" as="h2" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]" />
            <div className="mt-4 divide-y divide-border border-y border-border">
              {faq.map((item, index) => (
                <Fold key={item.question} title={<EditableText cmsKey={`faq.short.${index}.q`} value={item.question} label={`FAQ Kurzfrage ${index + 1}`} as="span" className="whitespace-normal" />}>
                  <EditableText cmsKey={`faq.short.${index}.a`} value={item.answer} label={`FAQ Kurzantwort ${index + 1}`} as="p" multiline className="max-w-3xl text-sm leading-relaxed" />
                </Fold>
              ))}
            </div>
          </section>
        </div>

        <EditableText cmsKey="faq.mobileTitle" value="Fragen" label="FAQ Mobil Titel" as="h1" className="text-balance font-display text-[clamp(2rem,8vw,2.75rem)] font-medium leading-[1.05] tracking-[-0.03em] md:hidden" />

        <section className="mt-6 md:mt-12" aria-label="Alle Fragen">
          <EditableText cmsKey="faq.listTitle" value="Alle Fragen" label="FAQ Liste Titel" as="h2" className="hidden font-display text-3xl font-medium leading-tight tracking-[-0.03em] md:block" />
          <FaqBoard faqs={publicFaqs} />
        </section>

        <div className="hidden md:block">
          <FlowButton href="/kontakt" text="Beratungstermin buchen ->" className="mt-8 w-full sm:w-auto" />
        </div>
      </div>
    </PageFrame>
  );
}
