"use client";

import { useMemo } from "react";
import { EditableCta } from "@/components/cms/editable-cta";
import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { faqs } from "@/lib/faqs100";
import { FAQ_PER_TOPIC, isPlaceholderFaq } from "@/lib/faq-categories";
import { useCmsOptional } from "@/components/cms/content-provider";

const classicNumbers = [1, 2, 4, 10, 11, 12, 22, 25, 30, 41, 47, 89];

function dropClassicFaq(question: string) {
  const value = question.trim();
  if (isPlaceholderFaq(value)) return true;
  return /schülersprachreise/i.test(value);
}

export function UsaClassicFaq() {
  const cms = useCmsOptional();
  const visible = useMemo(() => {
    const items = faqs
      .filter((item) => classicNumbers.includes(item.n))
      .map((item) => ({
        ...item,
        question: cms?.text(`faq.item.seed-${item.n}.q`, item.question) ?? item.question,
        answer: cms?.text(`faq.item.seed-${item.n}.a`, item.answer) ?? item.answer,
      }))
      .filter((item) => !dropClassicFaq(item.question))
      .filter((item) => !cms?.isFieldHidden(`faq.item.seed-${item.n}.q`));
    return items.slice(0, FAQ_PER_TOPIC);
  }, [cms]);

  return (
    <section className="mt-14" aria-label="Fragen zu USA Classic">
      <EditableText cmsKey="classic.faq.title" value="Fragen zu USA Classic" label="USA Classic Fragen Titel" as="h2" className="w-full font-display text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl" />
      {visible.length === 0 ? (
        <EditableText cmsKey="classic.faq.empty" value="Dazu liegt hier keine USA-Classic-Frage. Die ganze Liste steht in den 100 Fragen." label="USA Classic FAQ leer" as="p" className="mt-4 text-sm leading-snug" />
      ) : (
        <div className="mt-4 divide-y divide-border border-y border-border">
          {visible.map((item) => (
            <Fold
              key={item.n}
              title={<EditableText cmsKey={`faq.item.seed-${item.n}.q`} value={item.question} label="FAQ Frage" as="span" className="whitespace-normal" />}
            >
              <div className="w-full space-y-3 text-sm leading-relaxed">
                <EditableText cmsKey={`faq.item.seed-${item.n}.a`} value={item.answer} label="FAQ Antwort" as="p" multiline className="w-full" />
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
