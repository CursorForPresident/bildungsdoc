import { EditableText } from "@/components/cms/editable-text";
import { Fold } from "@/components/fold";
import { readPublicFaqs } from "@/lib/faq-store";
import { readOverrides } from "@/lib/cms/store";
import type { FaqCategoryId } from "@/lib/faq-categories";

const categoryBySlug: Record<string, FaqCategoryId> = {
  schuelersprachreisen: "schuelersprachreisen",
  schueleraustausch: "schueleraustausch",
  kurzprogramme: "kurzprogramme",
  auslandsjahr: "auslandsjahr",
  "work-and-travel": "work-and-travel",
  freiwilligenarbeit: "freiwilligenarbeit",
  "sprachreisen-erwachsene": "sprachreisen-erwachsene",
  auslandspraktikum: "auslandspraktikum",
  "studium-oder-ausbildung": "allgemein",
  arbeitswelt: "allgemein",
  auslandsfoerderung: "auslandsfoerderung",
};

export async function ProgramQuestions({ slug }: { slug: string }) {
  const category = categoryBySlug[slug] ?? "allgemein";
  const [faqs, overrides] = await Promise.all([readPublicFaqs(), readOverrides()]);
  const hidden = new Set(overrides.studio.hiddenFields ?? []);
  const visibleFaqs = faqs.filter((item) => !hidden.has(`faq.item.${item.id}.q`));
  const preferred = visibleFaqs.filter((item) => item.category === category);
  const fallback = visibleFaqs.filter((item) => item.category === "allgemein" || item.category === "schueleraustausch");
  const seen = new Set<string>();
  const items = [...preferred, ...fallback]
    .filter((item) => {
      const key = item.question.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 6);
  if (items.length === 0) return null;

  return (
    <section className="mt-12" aria-label="Passende Fragen">
      <EditableText cmsKey="program.questions.title" value="Passende Fragen" label="Programm Fragen Titel" as="h2" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]" />
      <div className="mt-4 divide-y divide-border border-y border-border">
        {items.map((item) => (
          <Fold
            key={item.id}
            title={<EditableText cmsKey={`faq.item.${item.id}.q`} value={item.question} label="FAQ Frage" as="span" className="whitespace-normal" />}
          >
            <div className="max-w-3xl space-y-3 text-sm leading-relaxed">
              <EditableText cmsKey={`faq.item.${item.id}.a`} value={item.answer} label="FAQ Antwort" as="p" multiline />
              {item.praxis ? (
                <p>
                  <span className="font-medium">Praxis. </span>
                  <EditableText cmsKey={`faq.item.${item.id}.praxis`} value={item.praxis} label="FAQ Praxis" as="span" />
                </p>
              ) : null}
            </div>
          </Fold>
        ))}
      </div>
    </section>
  );
}
