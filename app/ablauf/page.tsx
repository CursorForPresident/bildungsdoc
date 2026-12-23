import type { Metadata } from "next";
import { EditableText } from "@/components/cms/editable-text";
import { PageFrame } from "@/components/page-frame";
import { ProcessList } from "@/components/process-list";
import { FlowButton } from "@/components/ui/flow-button";
import { publicPageMetadata } from "@/lib/page-meta";
import { brand } from "@/lib/site-content";

export const metadata: Metadata = publicPageMetadata(
  "Ablauf",
  "So läuft die Auslandsberatung bei bildungsdoc in Dresden oder online.",
  "/ablauf",
);

export default function AblaufPage() {
  return (
    <PageFrame>
      <div className="section-wrap section-space">
        <EditableText cmsKey="ablauf.eyebrow" value="Ablauf" label="Ablauf Eyebrow" as="p" className="text-xs uppercase tracking-[0.18em] text-muted-foreground" />
        <EditableText cmsKey="ablauf.title" value="In Ruhe entscheiden." label="Ablauf Titel" as="h1" multiline className="mt-4 max-w-[14ch] font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]" />
        <ProcessList />
        <FlowButton href="/beratung" text={brand.ctaShort} className="mt-10 w-full sm:w-auto" />
      </div>
    </PageFrame>
  );
}
