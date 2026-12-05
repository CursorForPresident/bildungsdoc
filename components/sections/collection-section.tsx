import Link from "next/link";
import { ProcessList } from "@/components/process-list";
import { RevealGroup, RevealItem } from "@/components/reveal";
import { brand } from "@/lib/site-content";

export function CollectionSection() {
  return (
    <section className="section-space">
      <div className="section-wrap">
        <RevealGroup>
          <RevealItem index={0} className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Ablauf</p>
              <h2 className="mt-4 max-w-[14ch] font-display text-[clamp(2.1rem,5vw,4rem)] leading-[1.02] tracking-[-0.03em]">
                Beratung in Dresden oder online.
              </h2>
            </div>
            <Link href="/beratung" className="btn btn-solid w-full md:w-auto">
              {brand.ctaShort}
            </Link>
          </RevealItem>
        </RevealGroup>
        <ProcessList />
      </div>
    </section>
  );
}
