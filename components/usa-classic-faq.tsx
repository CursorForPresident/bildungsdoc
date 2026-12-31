"use client";

import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { useCmsOptional } from "@/components/cms/content-provider";
import { programFaqCmsKey, type ResolvedFaq } from "@/lib/faq-program";

export function UsaClassicFaq({ items }: { items: ResolvedFaq[] }) {
  const cms = useCmsOptional();

  return (
    <section className="mt-14" aria-label="Fragen zu USA Classic">
      <EditableText cmsKey="classic.faq.title" value="Fragen zu USA Classic" label="USA Classic Fragen Titel" as="h2" className="w-full font-display text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl" />
      {items.length === 0 ? (
        <EditableText cmsKey="classic.faq.empty" value="Dazu liegt hier keine USA-Classic-Frage. Die ganze Liste steht in den 100 Fragen." label="USA Classic FAQ leer" as="p" className="mt-4 text-sm leading-snug" />
      ) : (
        <div className="mt-4 divide-y divide-border border-y border-border">
          {items.map((item) => (
            <Fold
              key={item.id}
              title={
                <EditableText
                  cmsKey={programFaqCmsKey("usa-classic", item.id, "q")}
                  value={item.question}
                  label="FAQ Frage"
                  as="span"
                  className="whitespace-normal"
                />
              }
            >
              <div className="w-full space-y-3 text-sm leading-relaxed">
                <EditableText
                  cmsKey={programFaqCmsKey("usa-classic", item.id, "a")}
                  value={item.answer}
                  label="FAQ Antwort"
                  as="p"
                  multiline
                  className="w-full"
                />
                {cms?.editMode ? (
                  <EditableCta cmsKey="classic.faq.talk" href="/kontakt" label="Persönlich im Gespräch klären →" className="inline-flex min-h-11 items-center underline" />
                ) : null}
              </div>
            </Fold>
          ))}
        </div>
      )}
      {cms?.editMode ? (
        <EditableCta cmsKey="classic.faq.all" href="/faq" label="Alle 100 Fragen & Antworten durchsuchen →" className="mt-4 inline-flex min-h-11 items-center text-sm font-medium underline" />
      ) : null}
    </section>
  );
}
