import type { Metadata } from "next";
import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { FaqBoard } from "@/components/faq-board";
import { InfoExtras } from "@/components/info-extras";
import { PageFrame } from "@/components/page-frame";
import { EditableCta } from "@/components/cms/editable-cta";
import { readPublicFaqs } from "@/lib/faq-store";
import { resolvePageMetadata } from "@/lib/page-meta";
import { faq, faqIntro } from "@/lib/site-content";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata(
    "/faq",
    "FAQ",
    "Fragen von Eltern zu Sicherheit, Gastfamilie, Schule, Heimweh und Rückkehr.",
  );
}

export default async function FaqPage() {
  const publicFaqs = await readPublicFaqs();
  return (
    <PageFrame>
      <div className="section-wrap min-w-0 py-10 text-foreground sm:py-14">
        <div>
          <EditableText cmsKey="faq.eyebrow" value="FAQ" label="FAQ Eyebrow" as="p" className="text-xs tracking-[0.14em] text-muted-foreground" />
          <EditableText cmsKey="faq.title" value={faqIntro.title} label="FAQ Titel" as="h1" multiline className="mt-3 w-full font-display text-[clamp(2.4rem,6vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.03em]" />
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

        <section className="mt-6 md:mt-12" aria-label="Alle Fragen">
          <EditableText cmsKey="faq.listTitle" value="Alle Fragen" label="FAQ Liste Titel" as="h2" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]" />
          <FaqBoard faqs={publicFaqs} />
        </section>

        <InfoExtras prefix="faq" />
        <EditableCta cmsKey="faq.cta" href="/kontakt" label="Beratungstermin buchen" className="btn btn-solid mt-8 inline-flex w-full sm:w-auto" />
      </div>
    </PageFrame>
  );
}
