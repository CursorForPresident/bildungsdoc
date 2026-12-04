import Link from "next/link";
import { brand, processSteps } from "@/lib/site-content";

export function CollectionSection() {
  return (
    <section className="section-wrap py-16 md:py-24">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Ablauf</p>
          <h2 className="mt-4 max-w-[14ch] font-display text-[clamp(2.1rem,5vw,4rem)] leading-[1.02] tracking-[-0.03em]">
            Beratung in Dresden oder online.
          </h2>
        </div>
        <Link href="/beratung" className="btn btn-solid w-full md:w-auto">
          {brand.ctaShort}
        </Link>
      </div>
      <ol className="mt-12 grid gap-4">
        {processSteps.map((step) => (
          <li key={step.index} className="grid gap-3 rounded-3xl bg-secondary p-6 md:grid-cols-[5rem_1fr] md:gap-6 md:p-8">
            <span className="font-display text-3xl tracking-[-0.04em] text-foreground/35">{step.index}</span>
            <div>
              <h3 className="text-xl font-medium">{step.title}</h3>
              <p className="mt-2 max-w-3xl leading-relaxed text-foreground/75">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
