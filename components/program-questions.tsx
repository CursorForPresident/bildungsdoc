import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { readOverrides } from "@/lib/cms/store";
import { pickProgramFaqs, programFaqCmsKey } from "@/lib/faq-program";
import { readAdminFaqs } from "@/lib/faq-store";

export async function ProgramQuestions({ slug }: { slug: string }) {
  const [faqs, overrides] = await Promise.all([readAdminFaqs(), readOverrides()]);
  const hidden = new Set(overrides.studio.hiddenFields ?? []);
  const visibleFaqs = faqs.filter((item) => !hidden.has(`faq.item.${item.id}.q`));
  const items = pickProgramFaqs(visibleFaqs, overrides.texts, slug);
  if (items.length === 0) return null;

  return (
    <section className="mt-12" aria-label="Passende Fragen">
      <EditableText
        cmsKey={`program.questions.${slug}.title`}
        value={slug === "auslandsjahr" ? "FAQ: Häufige Fragen zum Auslandsjahr nach dem Abitur" : "Passende Fragen"}
        label="Programm Fragen Titel"
        as="h2"
        className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]"
      />
      <div className="mt-4 divide-y divide-border border-y border-border">
        {items.map((item) => (
          <Fold
            key={item.id}
            title={
              <EditableText
                cmsKey={programFaqCmsKey(slug, item.id, "q")}
                value={item.question}
                label="FAQ Frage"
                as="span"
                className="whitespace-normal"
              />
            }
          >
            <div className="w-full space-y-3 text-sm leading-relaxed">
              <EditableText
                cmsKey={programFaqCmsKey(slug, item.id, "a")}
                value={item.answer}
                label="FAQ Antwort"
                as="p"
                multiline
                className="w-full"
              />
            </div>
          </Fold>
        ))}
      </div>
    </section>
  );
}
