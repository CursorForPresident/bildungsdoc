import type { Metadata } from "next";
import Link from "next/link";
import { PageFrame } from "@/components/page-frame";
import { ProcessList } from "@/components/process-list";
import { brand } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Ablauf",
  description: "So läuft die Auslandsberatung bei bildungsdoc in Dresden oder online.",
};

export default function AblaufPage() {
  return (
    <PageFrame>
      <div className="section-wrap section-space">
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Ablauf</p>
        <h1 className="mt-4 max-w-[14ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]">
          In Ruhe entscheiden.
        </h1>
        <ProcessList />
        <Link href="/beratung" className="btn btn-solid mt-10 w-full sm:w-auto">
          {brand.ctaShort}
        </Link>
      </div>
    </PageFrame>
  );
}
