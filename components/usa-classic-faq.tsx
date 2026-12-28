"use client";

import { useMemo } from "react";
import Link from "next/link";
import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { faqs } from "@/lib/faqs100";
import { FAQ_PER_TOPIC, isPlaceholderFaq } from "@/lib/faq-categories";
import { useCmsOptional } from "@/components/cms/content-provider";

const classicNumbers = [1, 2, 4, 10, 11, 12, 14, 15, 21, 22, 25, 26, 30, 41, 44, 47, 65, 89, 90];

export function UsaClassicFaq() {
  const cms = useCmsOptional();
  const pool = useMemo(() => {
    const items = faqs
      .filter((item) => classicNumbers.includes(item.n))
      .map((item) => ({
        ...item,
        question: cms?.text(`faq.item.seed-${item.n}.q`, item.question) ?? item.question,
        answer: cms?.text(`faq.item.seed-${item.n}.a`, item.answer) ?? item.answer,
      }))
      .filter((item) => cms?.editMode || !isPlaceholderFaq(item.question))
      .filter((item) => cms?.editMode || !cms?.isFieldHidden(`faq.item.seed-${item.n}.q`));
    return cms?.editMode ? items : items.slice(0, FAQ_PER_TOPIC);
  }, [cms]);
  return (
    <section className="mt-14" aria-label="Fragen zu USA Classic">
      <EditableText cmsKey="classic.faq.title" value="Fragen zu USA Classic" label="USA Classic Fragen Titel" as="h2" className="text-balance font-display text-3xl font-medium leading-tight tracking-[-0.03em] sm:text-4xl" />
      {pool.length === 0 ? (
        <p className="mt-4 text-sm leading-snug">Dazu liegt hier keine USA-Classic-Frage.</p>
      ) : (
        <div className="mt-4 divide-y divide-border border-y border-border">
          {pool.map((item) => (
            <Fold
              key={item.n}
              title={<EditableText cmsKey={`faq.item.seed-${item.n}.q`} value={item.question} label="FAQ Frage" as="span" className="whitespace-normal" />}
            >
              <div className="max-w-3xl space-y-3 text-sm leading-relaxed">
                <EditableText cmsKey={`faq.item.seed-${item.n}.a`} value={item.answer} label="FAQ Antwort" as="p" multiline />
                <p>
                  <span className="font-medium">Praxis. </span>
                  <EditableText cmsKey={`faq.item.seed-${item.n}.praxis`} value={item.praxis} label="FAQ Praxis" as="span" />
                </p>
                <Link href="#beratung" className="inline-flex min-h-11 items-center underline">
                  Persönlich im Gespräch klären →
                </Link>
              </div>
            </Fold>
          ))}
        </div>
      )}
    </section>
  );
}
