import { facts, guarantees } from "@/lib/site-content";

export function EditorialSection() {
  return (
    <section>
      <div className="grid border-y border-border md:grid-cols-2 lg:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label} className="border-b border-border px-6 py-8 last:border-b-0 md:border-r md:px-8 lg:border-b-0 lg:py-12">
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{fact.label}</p>
            <p className="mt-3 font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-none tracking-[-0.03em]">{fact.value}</p>
          </div>
        ))}
      </div>
      <div className="section-wrap grid gap-4 py-12 md:grid-cols-2 md:py-16">
        {guarantees.map((item) => (
          <p key={item} className="rounded-3xl border border-border px-6 py-5 text-base leading-relaxed">
            {item}
          </p>
        ))}
      </div>
    </section>
  );
}
