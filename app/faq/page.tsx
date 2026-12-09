import type { Metadata } from "next";
import { FaqBoard } from "@/components/faq-board";
import { PageFrame } from "@/components/page-frame";
import { FlowButton } from "@/components/ui/flow-button";
import { brand } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Fragen von Eltern zu Sicherheit, Gastfamilie, Schule, Heimweh und Rückkehr.",
};

export default function FaqPage() {
  return (
    <PageFrame>
      <div className="section-wrap min-w-0 py-10 text-[#111111] sm:py-14">
        <p className="text-xs tracking-[0.14em] text-[#525252]">FAQ</p>
        <h1 className="mt-3 max-w-[16ch] text-balance font-display text-[clamp(2.4rem,6vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.03em]">
          Fragen zur Auslandsberatung.
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed sm:text-base">
          Jede Frage lässt sich auf- und zuklappen. Die Suche zeigt die passenden Fragen.
        </p>
        <FaqBoard />
        <FlowButton href="/beratung" text={brand.ctaShort} className="mt-8 w-full sm:w-auto" />
      </div>
    </PageFrame>
  );
}
