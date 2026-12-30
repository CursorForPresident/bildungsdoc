import type { Metadata } from "next";
import { EditableText } from "@/components/cms/editable-text";
import { InfoExtras } from "@/components/info-extras";
import { PageFrame } from "@/components/page-frame";
import { ProcessList } from "@/components/process-list";
import { EditableCta } from "@/components/cms/editable-cta";
import { resolvePageMetadata } from "@/lib/page-meta";
import { brand } from "@/lib/site-content";

export async function generateMetadata(): Promise<Metadata> {
  return resolvePageMetadata(
    "/ablauf",
    "Ablauf",
    "So läuft die Auslandsberatung bei bildungsdoc in Dresden oder online.",
  );
}

export default function AblaufPage() {
  return (
    <PageFrame>
      <div className="section-wrap section-space">
        <EditableText cmsKey="ablauf.eyebrow" value="Ablauf" label="Ablauf Eyebrow" as="p" className="text-xs uppercase tracking-[0.18em] text-muted-foreground" />
        <EditableText cmsKey="ablauf.title" value="In Ruhe entscheiden." label="Ablauf Titel" as="h1" multiline className="mt-4 w-full font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.03em]" />
        <ProcessList />
        <InfoExtras prefix="ablauf" />
        <EditableCta cmsKey="ablauf.cta" href="/beratung" label={brand.ctaShort} className="btn btn-solid mt-10 inline-flex w-full sm:w-auto" />
      </div>
    </PageFrame>
  );
}
