import { Fold } from "@/components/fold";
import { faqs, type FaqBlockId } from "@/lib/faqs100";

const blocksBySlug: Record<string, FaqBlockId[]> = {
  schuelersprachreisen: ["schule", "freizeit"],
  schueleraustausch: ["sicherheit", "gastfamilie", "schule", "heimweh"],
  kurzprogramme: ["organisation", "freizeit", "sicherheit"],
  auslandsjahr: ["organisation", "rueckkehr"],
  "work-and-travel": ["organisation", "freizeit"],
  freiwilligenarbeit: ["sicherheit", "betreuung", "freizeit"],
  "sprachreisen-erwachsene": ["organisation", "freizeit"],
  auslandspraktikum: ["organisation", "rueckkehr"],
  "studium-oder-ausbildung": ["organisation", "rueckkehr"],
  arbeitswelt: ["freizeit", "rueckkehr"],
  auslandsfoerderung: ["organisation"],
};

export function ProgramQuestions({ slug }: { slug: string }) {
  const blocks = blocksBySlug[slug] ?? ["organisation"];
  const items = faqs.filter((item) => blocks.includes(item.block)).slice(0, 6);
  if (items.length === 0) return null;

  return (
    <section className="mt-12" aria-labelledby="programm-fragen">
      <h2 id="programm-fragen" className="font-display text-3xl font-medium leading-tight tracking-[-0.03em]">
        Passende Fragen
      </h2>
      <div className="mt-4 divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
        {items.map((item) => (
          <Fold key={item.n} title={<span className="whitespace-normal">{item.question}</span>}>
            <div className="max-w-3xl space-y-3 text-sm leading-relaxed">
              <p>{item.answer}</p>
              <p>
                <span className="font-medium">Praxis. </span>
                {item.praxis}
              </p>
            </div>
          </Fold>
        ))}
      </div>
    </section>
  );
}
