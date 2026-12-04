import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { brand, processSteps } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Ablauf",
  description: "So läuft die Auslandsberatung bei bildungsdoc in Dresden oder online.",
};

export default function AblaufPage() {
  return (
    <PageFrame>
      <div className="section-wrap py-12 md:py-16">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Ablauf</p>
        <h1 className="mt-4 max-w-[14ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
          In Ruhe entscheiden.
        </h1>
        <ol className="mt-12 grid gap-4">
          {processSteps.map((step) => (
            <li key={step.index} className="grid gap-2 rounded-3xl bg-secondary p-6 md:grid-cols-[5rem_1fr] md:p-8">
              <span className="font-display text-3xl text-foreground/35">{step.index}</span>
              <div>
                <h2 className="text-xl font-medium">{step.title}</h2>
                <p className="mt-2 leading-relaxed text-foreground/75">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <Link href="/beratung" className="btn btn-solid mt-10 w-full sm:w-auto">
          {brand.cta}
        </Link>
      </div>
    </PageFrame>
  );
}
